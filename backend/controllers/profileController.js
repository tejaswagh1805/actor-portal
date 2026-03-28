const Profile = require('../models/Profile');
const fs = require('fs');
const path = require('path');

const ensureProfile = async (userId) => {
  let profile = await Profile.findOne({ user: userId });
  if (!profile) {
    profile = await Profile.create({ user: userId });
  }
  return profile;
};

// ── existing ──────────────────────────────────────────────

const getMyProfile = async (req, res) => {
  try {
    await ensureProfile(req.user._id);
    const profile = await Profile.findOne({ user: req.user._id }).populate('user', 'name email role');
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const body = req.body;
    const setFields = {};

    if (body.bio        !== undefined) setFields.bio        = body.bio;
    if (body.age        !== undefined && body.age !== '') setFields.age = body.age;
    if (body.gender     !== undefined && body.gender !== '') setFields.gender = body.gender;
    if (body.nationality!== undefined) setFields.nationality = body.nationality;
    if (body.height     !== undefined) setFields.height     = body.height;
    if (body.weight     !== undefined) setFields.weight     = body.weight;
    if (body.experience !== undefined) setFields.experience = body.experience;
    if (body.isPublic   !== undefined) setFields.isPublic   = body.isPublic;
    if (body.city       !== undefined) setFields.city       = body.city;
    if (body.phone      !== undefined) setFields.phone      = body.phone;

    if (body.languages !== undefined)
      setFields.languages = typeof body.languages === 'string'
        ? body.languages.split(',').map(l => l.trim()).filter(Boolean)
        : body.languages;

    if (body.skills !== undefined)
      setFields.skills = typeof body.skills === 'string'
        ? body.skills.split(',').map(s => s.trim()).filter(Boolean)
        : body.skills;

    if (body.socialLinks && typeof body.socialLinks === 'object') {
      ['instagram', 'twitter', 'facebook', 'imdb'].forEach(key => {
        if (body.socialLinks[key] !== undefined)
          setFields[`socialLinks.${key}`] = body.socialLinks[key];
      });
    }

    if (body.awards        !== undefined) setFields.awards        = body.awards;
    if (body.workExperience!== undefined) setFields.workExperience = body.workExperience;

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $set: setFields },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate('user', 'name email role');

    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const imageUrl = `/uploads/${req.file.filename}`;
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { profileImage: imageUrl },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ profileImage: profile.profileImage });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadGalleryImages = async (req, res) => {
  try {
    if (!req.files?.length) return res.status(400).json({ message: 'No files uploaded' });
    const imageUrls = req.files.map(f => `/uploads/${f.filename}`);
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $push: { gallery: { $each: imageUrls } } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ gallery: profile.gallery });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllProfiles = async (req, res) => {
  try {
    const { role, search, nationality, language, skill, sort = 'newest', page = 1, limit = 12 } = req.query;

    // profile-level filters
    const profileFilter = { isPublic: true };
    if (nationality) profileFilter.nationality = { $regex: nationality, $options: 'i' };
    if (language)    profileFilter.languages    = { $in: [new RegExp(language, 'i')] };
    if (skill)       profileFilter.skills       = { $in: [new RegExp(skill, 'i')] };

    // sort
    const sortMap = {
      newest:   { createdAt: -1 },
      oldest:   { createdAt:  1 },
      complete: { completionScore: -1 }
    };
    const sortOption = sortMap[sort] || sortMap.newest;

    const lim  = Number(limit);
    const skip = (Number(page) - 1) * lim;

    let profiles = await Profile.find(profileFilter)
      .populate({ path: 'user', select: 'name email role', match: role ? { role } : {} })
      .sort(sortOption)
      .lean();

    // filter out null users (role mismatch) + name search
    let filtered = profiles.filter(p => p.user);
    if (search) {
      const re = new RegExp(search, 'i');
      filtered = filtered.filter(p => re.test(p.user.name));
    }

    // completion score sort (client-side calc since it's derived)
    if (sort === 'complete') {
      filtered.sort((a, b) => {
        const score = p => [
          p.profileImage, p.bio, p.age, p.gender, p.nationality,
          p.height, p.weight, p.skills?.length, p.languages?.length,
          p.experience, p.gallery?.length, p.videoReel, p.resume
        ].filter(Boolean).length;
        return score(b) - score(a);
      });
    }

    const total = filtered.length;
    const paginated = filtered.slice(skip, skip + lim);

    res.json({ profiles: paginated, total, page: Number(page), pages: Math.ceil(total / lim) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProfileById = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const isValidId = mongoose.Types.ObjectId.isValid(req.params.id);
    if (!isValidId) return res.status(404).json({ message: 'Profile not found' });

    // try Profile _id first, then fallback to user _id
    let profile = await Profile.findById(req.params.id).populate('user', 'name email role');
    if (!profile) {
      profile = await Profile.findOne({ user: req.params.id }).populate('user', 'name email role');
    }
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    await Profile.findByIdAndUpdate(profile._id, { $inc: { viewCount: 1 } });
    profile.viewCount = (profile.viewCount || 0) + 1;

    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── new ───────────────────────────────────────────────────

const deleteGalleryImage = async (req, res) => {
  try {
    const { imageUrl } = req.body;
    if (!imageUrl) return res.status(400).json({ message: 'imageUrl required' });

    // remove from DB
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { gallery: imageUrl } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // delete file from disk
    const filePath = path.join(__dirname, '..', imageUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    res.json({ gallery: profile.gallery });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadVideoReel = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No video uploaded' });
    const videoUrl = `/uploads/${req.file.filename}`;

    // delete old video from disk if exists
    const existing = await ensureProfile(req.user._id);
    if (existing?.videoReel) {
      const old = path.join(__dirname, '..', existing.videoReel);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { videoReel: videoUrl },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ videoReel: profile.videoReel });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No PDF uploaded' });
    const resumeUrl = `/uploads/${req.file.filename}`;

    // delete old resume from disk if exists
    const existing = await ensureProfile(req.user._id);
    if (existing?.resume) {
      const old = path.join(__dirname, '..', existing.resume);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { resume: resumeUrl },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ resume: profile.resume });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/profiles/recent  — last 8 joined public profiles
const getRecentlyJoined = async (req, res) => {
  try {
    const profiles = await Profile.find({ isPublic: true })
      .populate('user', 'name role')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();
    res.json(profiles.filter(p => p.user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/profiles/me/verify  — user requests verified badge
const requestVerification = async (req, res) => {
  try {
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { isVerified: true },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ isVerified: profile.isVerified });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/profiles/featured
const getFeaturedProfiles = async (req, res) => {
  try {
    const profiles = await Profile.find({ isPublic: true, isFeatured: true })
      .populate('user', 'name role')
      .limit(6)
      .lean();
    res.json(profiles.filter(p => p.user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/profiles/:id/similar
const getSimilarProfiles = async (req, res) => {
  try {
    const current = await Profile.findById(req.params.id).populate('user', 'role');
    if (!current) return res.json([]);

    const filter = {
      _id:      { $ne: current._id },
      isPublic: true,
      $or: [
        { 'user': { $exists: true } }
      ]
    };
    if (current.nationality) filter.nationality = current.nationality;

    let similar = await Profile.find(filter)
      .populate({ path: 'user', select: 'name role', match: current.user?.role ? { role: current.user.role } : {} })
      .limit(20)
      .lean();

    similar = similar.filter(p => p.user);

    // score by shared skills
    const currentSkills = new Set(current.skills || []);
    similar = similar
      .map(p => ({
        ...p,
        _score: (p.skills || []).filter(s => currentSkills.has(s)).length
      }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 6);

    res.json(similar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/profiles/map — all public profiles with city
const getMapProfiles = async (req, res) => {
  try {
    const profiles = await Profile.find({ isPublic: true, city: { $ne: '' } })
      .populate('user', 'name role')
      .select('city nationality profileImage user isVerified avgRating')
      .lean();
    res.json(profiles.filter(p => p.user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getMyProfile, updateProfile, uploadProfileImage, uploadGalleryImages,
  getAllProfiles, getProfileById, deleteGalleryImage, uploadVideoReel,
  uploadResume, getRecentlyJoined, requestVerification,
  getFeaturedProfiles, getSimilarProfiles, getMapProfiles
};
