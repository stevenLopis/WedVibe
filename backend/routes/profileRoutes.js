const express = require('express');
const {
  createOrUpdateProfile,
  updateProfileById,
  getMyProfile,
  browseProfiles,
  getRecommendedMatches,
  getProfileById,
  uploadPhotos,
  deletePhoto,
  setPrimaryPhoto,
  updatePrivacySettings,
} = require('../controllers/profileController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, browseProfiles);
router.get('/me', protect, getMyProfile);
router.get('/recommended', protect, getRecommendedMatches);
router.post('/', protect, createOrUpdateProfile);
router.post('/photos', protect, upload.array('photos', 6), uploadPhotos);
router.put('/photos/primary', protect, setPrimaryPhoto);
router.delete('/photos/:photoId', protect, deletePhoto);
router.put('/privacy', protect, updatePrivacySettings);
router.get('/:id', optionalAuth, getProfileById);
router.put('/:id', protect, updateProfileById);

module.exports = router;
