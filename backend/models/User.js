const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    mobile: {
      type: String,
      trim: true,
      default: '',
    },
    passwordHash: {
      type: String,
      select: false,
    },
    authProvider: {
      type: String,
      enum: ['local'],
      default: 'local',
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', ''],
      default: '',
    },
    dateOfBirth: {
      type: Date,
    },
    religion: {
      type: String,
      trim: true,
      default: '',
    },
    community: {
      type: String,
      trim: true,
      default: '',
    },
    accountType: {
      type: String,
      enum: ['Self', 'Parent', 'Sibling', 'Relative', 'Friend'],
      default: 'Self',
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      index: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    emailVerificationExpires: {
      type: Date,
      select: false,
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isSuspended: {
      type: Boolean,
      default: false,
      index: true,
    },
    suspensionReason: {
      type: String,
      default: '',
    },
    membershipPlan: {
      type: String,
      enum: ['free', 'gold', 'platinum'],
      default: 'free',
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDemoAccount: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.methods.toSafeJSON = function () {
  return {
    _id: this._id,
    fullName: this.fullName,
    email: this.email,
    mobile: this.mobile,
    authProvider: this.authProvider,
    gender: this.gender,
    dateOfBirth: this.dateOfBirth,
    religion: this.religion,
    community: this.community,
    accountType: this.accountType,
    role: this.role,
    isEmailVerified: this.isEmailVerified,
    profileCompleted: this.profileCompleted,
    isActive: this.isActive,
    isSuspended: this.isSuspended,
    membershipPlan: this.membershipPlan,
    isOnline: this.isOnline,
    lastSeen: this.lastSeen,
    avatarUrl: this.avatarUrl,
    isDemo: Boolean(this.isDemo || this.isDemoAccount),
    isDemoAccount: Boolean(this.isDemoAccount || this.isDemo),
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
