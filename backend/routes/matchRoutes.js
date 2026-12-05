const express = require('express');
const { getMyMatches, getMatchById, getDashboardSummary } = require('../controllers/matchController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/dashboard-summary', getDashboardSummary);
router.get('/', getMyMatches);
router.get('/:id', getMatchById);

module.exports = router;
