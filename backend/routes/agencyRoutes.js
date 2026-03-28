const express = require('express');
const router  = express.Router();
const {
  registerAgency, getMyAgency, updateAgency, uploadLogo,
  getAllAgencies, getAgencyById,
  sendHireRequest, getReceivedRequests, getSentRequests, respondToRequest
} = require('../controllers/agencyController');
const { protect } = require('../middleware/authMiddleware');
const { upload }  = require('../middleware/uploadMiddleware');

router.get('/',                          getAllAgencies);
router.get('/me',                        protect, getMyAgency);
router.post('/register',                 protect, registerAgency);
router.put('/me',                        protect, updateAgency);
router.post('/me/logo',                  protect, upload.single('logo'), uploadLogo);
router.get('/hire/received',             protect, getReceivedRequests);
router.get('/hire/sent',                 protect, getSentRequests);
router.post('/hire',                     protect, sendHireRequest);
router.put('/hire/:requestId',           protect, respondToRequest);
router.get('/:id',                       getAgencyById);

module.exports = router;
