const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  verifyEmail,
  changePassword,
  deleteAccount,
} = require('../controllers/authController');
const { protect, optionalAuth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/errorHandler');

const router = express.Router();

router.post(
  '/register',
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name must be at least 2 characters.'),
    body('email').isEmail().withMessage('Please provide a valid email address.'),
    body('mobile').trim().isLength({ min: 8, max: 16 }).withMessage('Please provide a valid mobile number.'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
    body('confirmPassword').notEmpty().withMessage('Please confirm your password.'),
    body('gender').optional().isIn(['Male', 'Female', '']).withMessage('Please select Male or Female.'),
    body('dateOfBirth').optional().isISO8601().withMessage('Please provide a valid date of birth.'),
    body('accountType')
      .optional()
      .isIn(['Self', 'Parent', 'Sibling', 'Relative', 'Friend'])
      .withMessage('Invalid account type.'),
    validateRequest,
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    validateRequest,
  ],
  login
);

router.post('/logout', optionalAuth, logout);
router.get('/me', protect, getMe);
router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Valid email is required.'), validateRequest],
  forgotPassword
);
router.post(
  '/reset-password',
  [
    body('token').notEmpty().withMessage('Reset token is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('confirmPassword').notEmpty().withMessage('Confirm password is required.'),
    validateRequest,
  ],
  resetPassword
);
router.post('/verify-email', verifyEmail);
router.put(
  '/change-password',
  protect,
  [
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.'),
    validateRequest,
  ],
  changePassword
);
router.delete('/account', protect, deleteAccount);

module.exports = router;
