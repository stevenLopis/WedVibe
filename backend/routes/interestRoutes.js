const express = require('express');
const {
  sendInterest,
  getReceivedInterests,
  getSentInterests,
  acceptInterest,
  rejectInterest,
} = require('../controllers/interestController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/received', getReceivedInterests);
router.get('/sent', getSentInterests);
router.post('/:userId', sendInterest);
router.put('/:id/accept', acceptInterest);
router.put('/:id/reject', rejectInterest);

module.exports = router;
