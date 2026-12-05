const express = require('express');
const {
  adminLogin,
  getDashboardStats,
  getAllUsers,
  updateUser,
  deleteUser,
  verifyProfile,
  getReports,
  updateReport,
  getStories,
  createStory,
  deleteStory,
  getPlatformOptions,
  updatePlatformOptions,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/login', adminLogin);

router.use(protect, adminOnly);
router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/profiles/:id/verify', verifyProfile);
router.get('/reports', getReports);
router.put('/reports/:id', updateReport);
router.get('/stories', getStories);
router.post('/stories', createStory);
router.delete('/stories/:id', deleteStory);
router.get('/options', getPlatformOptions);
router.put('/options', updatePlatformOptions);

module.exports = router;
