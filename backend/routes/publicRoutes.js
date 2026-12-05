const express = require('express');
const { getHomepageData, submitContactMessage } = require('../controllers/publicController');

const router = express.Router();

router.get('/home', getHomepageData);
router.post('/contact', submitContactMessage);

module.exports = router;
