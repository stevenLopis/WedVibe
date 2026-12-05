const express = require('express');
const {
  blockUser,
  unblockUser,
  getBlockedUsers,
  createReport,
} = require('../controllers/safetyController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/blocked', getBlockedUsers);
router.post('/block/:userId', blockUser);
router.delete('/block/:userId', unblockUser);
router.post('/report', createReport);

module.exports = router;
