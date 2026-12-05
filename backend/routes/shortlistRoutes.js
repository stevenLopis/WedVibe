const express = require('express');
const {
  addToShortlist,
  getShortlist,
  removeFromShortlist,
} = require('../controllers/shortlistController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getShortlist);
router.post('/:userId', addToShortlist);
router.delete('/:userId', removeFromShortlist);

module.exports = router;
