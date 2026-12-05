const express = require('express');
const {
  getConversations,
  getMessages,
  sendMessage,
  markMessageRead,
  uploadChatImage,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.use(protect);
router.get('/conversations', getConversations);
router.post('/upload', upload.single('image'), uploadChatImage);
router.get('/:conversationId', getMessages);
router.post('/', sendMessage);
router.put('/:id/read', markMessageRead);

module.exports = router;
