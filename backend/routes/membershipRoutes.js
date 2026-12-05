const express = require('express');
const {
  getPlans,
  getMyMembership,
  createOrder,
  verifyPayment,
} = require('../controllers/membershipController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/plans', getPlans);
router.get('/my', protect, getMyMembership);
router.post('/create-order', protect, createOrder);
router.post('/verify-payment', protect, verifyPayment);

module.exports = router;
