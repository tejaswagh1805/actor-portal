const Agency      = require('../models/Agency');
const HireRequest = require('../models/HireRequest');
const path        = require('path');
const fs          = require('fs');

// POST /api/agency/register
const registerAgency = async (req, res) => {
  try {
    const exists = await Agency.findOne({ user: req.user._id });
    if (exists) return res.status(400).json({ message: 'Agency already registered for this account' });

    const { agencyName, type, description, website, phone, city, rolesHiring, socialLinks } = req.body;
    const agency = await Agency.create({
      user: req.user._id,
      agencyName, type, description, website, phone, city,
      rolesHiring: rolesHiring || [],
      socialLinks: socialLinks || {}
    });
    res.status(201).json(agency);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/agency/me
const getMyAgency = async (req, res) => {
  try {
    const agency = await Agency.findOne({ user: req.user._id }).populate('user', 'name email role');
    if (!agency) return res.status(404).json({ message: 'No agency found' });
    res.json(agency);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/agency/me
const updateAgency = async (req, res) => {
  try {
    const { agencyName, type, description, website, phone, city, rolesHiring, socialLinks } = req.body;
    const set = {};
    if (agencyName   !== undefined) set.agencyName   = agencyName;
    if (type         !== undefined) set.type         = type;
    if (description  !== undefined) set.description  = description;
    if (website      !== undefined) set.website      = website;
    if (phone        !== undefined) set.phone        = phone;
    if (city         !== undefined) set.city         = city;
    if (rolesHiring  !== undefined) set.rolesHiring  = rolesHiring;
    if (socialLinks) {
      ['instagram', 'linkedin', 'facebook'].forEach(k => {
        if (socialLinks[k] !== undefined) set[`socialLinks.${k}`] = socialLinks[k];
      });
    }
    const agency = await Agency.findOneAndUpdate(
      { user: req.user._id }, { $set: set }, { new: true }
    ).populate('user', 'name email role');
    res.json(agency);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/agency/me/logo
const uploadLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const logoUrl = `/uploads/${req.file.filename}`;
    const existing = await Agency.findOne({ user: req.user._id });
    if (existing?.logo) {
      const old = path.join(__dirname, '..', existing.logo);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }
    const agency = await Agency.findOneAndUpdate(
      { user: req.user._id }, { logo: logoUrl }, { new: true }
    );
    res.json({ logo: agency.logo });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/agency  — all agencies
const getAllAgencies = async (req, res) => {
  try {
    const { search, type } = req.query;
    const filter = {};
    if (type)   filter.type = type;
    let agencies = await Agency.find(filter).populate('user', 'name email role').lean();
    if (search) {
      const re = new RegExp(search, 'i');
      agencies = agencies.filter(a => re.test(a.agencyName) || re.test(a.city));
    }
    res.json(agencies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/agency/:id
const getAgencyById = async (req, res) => {
  try {
    const agency = await Agency.findById(req.params.id).populate('user', 'name email role');
    if (!agency) return res.status(404).json({ message: 'Agency not found' });
    res.json(agency);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/agency/:id/hire  — agency sends hire request to a talent
const sendHireRequest = async (req, res) => {
  try {
    const agency = await Agency.findOne({ user: req.user._id });
    if (!agency) return res.status(403).json({ message: 'Only agencies can send hire requests' });

    const { talentId, role, message, budget } = req.body;
    const exists = await HireRequest.findOne({ agency: agency._id, talent: talentId, status: 'pending' });
    if (exists) return res.status(400).json({ message: 'Hire request already sent to this talent' });

    const request = await HireRequest.create({
      agency: agency._id, talent: talentId, role, message, budget
    });

    // notify talent via socket if available
    const io = req.app.get('io');
    if (io) io.to(talentId).emit('hire_request', { agencyName: agency.agencyName, role });

    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/agency/hire/received  — talent sees their hire requests
const getReceivedRequests = async (req, res) => {
  try {
    const requests = await HireRequest.find({ talent: req.user._id })
      .populate({ path: 'agency', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/agency/hire/sent  — agency sees sent requests
const getSentRequests = async (req, res) => {
  try {
    const agency = await Agency.findOne({ user: req.user._id });
    if (!agency) return res.json([]);
    const requests = await HireRequest.find({ agency: agency._id })
      .populate('talent', 'name email role')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/agency/hire/:requestId  — talent accepts or declines
const respondToRequest = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'declined'].includes(status))
      return res.status(400).json({ message: 'Status must be accepted or declined' });

    const request = await HireRequest.findOneAndUpdate(
      { _id: req.params.requestId, talent: req.user._id },
      { status },
      { new: true }
    );
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  registerAgency, getMyAgency, updateAgency, uploadLogo,
  getAllAgencies, getAgencyById,
  sendHireRequest, getReceivedRequests, getSentRequests, respondToRequest
};
