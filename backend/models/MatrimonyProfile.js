const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    isPrimary: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const matrimonyProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    profileCode: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true },

    // Step 1: Basic Information
    basicInfo: {
      profileCreatedBy: {
        type: String,
        enum: ['Self', 'Parent', 'Sibling', 'Relative', 'Friend'],
        default: 'Self',
      },
      gender: { type: String, enum: ['Male', 'Female'], required: true, index: true },
      dateOfBirth: { type: Date, required: true },
      age: { type: Number, min: 18, max: 85, index: true },
      heightCm: { type: Number, min: 120, max: 230, index: true },
      heightLabel: { type: String, default: '' },
      weightKg: { type: Number, min: 30, max: 200 },
      maritalStatus: {
        type: String,
        enum: ['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce'],
        default: 'Never Married',
        index: true,
      },
      physicalStatus: {
        type: String,
        enum: ['Normal', 'Physically Challenged'],
        default: 'Normal',
      },
      bloodGroup: { type: String, default: '' },
    },

    // Step 2: Religion & Community
    religionInfo: {
      religion: { type: String, default: '', index: true },
      caste: { type: String, default: '', index: true },
      subCaste: { type: String, default: '' },
      motherTongue: { type: String, default: '', index: true },
      community: { type: String, default: '', index: true },
      manglikStatus: {
        type: String,
        enum: ['No', 'Yes', 'Anshik', 'Not Applicable', 'Does Not Matter'],
        default: 'Not Applicable',
      },
    },

    // Step 3: Education & Career
    careerInfo: {
      highestQualification: { type: String, default: '', index: true },
      collegeUniversity: { type: String, default: '' },
      educationField: { type: String, default: '' },
      occupation: { type: String, default: '', index: true },
      companyName: { type: String, default: '' },
      annualIncomeLakhs: { type: Number, default: 0, index: true },
      annualIncomeLabel: { type: String, default: '' },
      workingLocation: { type: String, default: '' },
      employmentType: {
        type: String,
        enum: ['Private Sector', 'Government / PSU', 'Business / Self-Employed', 'Doctor / Healthcare', 'Defense / Civil Services', 'Academic / Research', 'Not Working', ''],
        default: '',
      },
    },

    // Step 4: Family Details
    familyInfo: {
      fatherName: { type: String, default: '' },
      fatherOccupation: { type: String, default: '' },
      motherName: { type: String, default: '' },
      motherOccupation: { type: String, default: '' },
      brothersCount: { type: Number, default: 0, min: 0 },
      sistersCount: { type: Number, default: 0, min: 0 },
      marriedSiblings: { type: Number, default: 0, min: 0 },
      familyType: { type: String, enum: ['Nuclear', 'Joint', ''], default: '' },
      familyValues: { type: String, enum: ['Traditional', 'Moderate', 'Liberal', ''], default: '' },
      familyStatus: {
        type: String,
        enum: ['Middle Class', 'Upper Middle Class', 'Rich / Affluent', ''],
        default: '',
      },
      nativePlace: { type: String, default: '' },
      familyDescription: { type: String, default: '', maxlength: 1000 },
    },

    // Step 5: Lifestyle
    lifestyleInfo: {
      diet: {
        type: String,
        enum: ['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan', 'Jain', ''],
        default: '',
        index: true,
      },
      smoking: { type: String, enum: ['No', 'Occasionally', 'Yes', ''], default: 'No' },
      drinking: { type: String, enum: ['No', 'Socially', 'Yes', ''], default: 'No' },
      hobbies: [{ type: String }],
      interests: [{ type: String }],
      languagesKnown: [{ type: String }],
      aboutMe: { type: String, default: '', maxlength: 1500 },
    },

    // Step 6: Location
    locationInfo: {
      country: { type: String, default: 'India', index: true },
      state: { type: String, default: '', index: true },
      district: { type: String, default: '' },
      city: { type: String, default: '', index: true },
      currentLocation: { type: String, default: '' },
      nativePlace: { type: String, default: '' },
    },

    // Step 7: Partner Preferences
    partnerPreferences: {
      ageMin: { type: Number, default: 21 },
      ageMax: { type: Number, default: 35 },
      heightMinCm: { type: Number, default: 150 },
      heightMaxCm: { type: Number, default: 195 },
      maritalStatus: [{ type: String }],
      religion: [{ type: String }],
      caste: [{ type: String }],
      motherTongue: [{ type: String }],
      education: [{ type: String }],
      occupation: [{ type: String }],
      minIncomeLakhs: { type: Number, default: 0 },
      country: [{ type: String }],
      state: [{ type: String }],
      city: [{ type: String }],
      diet: [{ type: String }],
      familyValues: [{ type: String }],
      lifestyleNotes: { type: String, default: '' },
      familyNotes: { type: String, default: '' },
    },

    // Step 8: Profile Photos
    photos: [photoSchema],
    primaryPhoto: { type: String, default: '' },

    // Privacy Settings
    privacySettings: {
      profileVisibility: {
        type: String,
        enum: ['all', 'registered', 'matches'],
        default: 'all',
      },
      photoVisibility: {
        type: String,
        enum: ['all', 'registered', 'accepted'],
        default: 'all',
      },
      showIncome: { type: Boolean, default: true },
      showFamilyDetails: { type: Boolean, default: true },
      showContactToMatches: { type: Boolean, default: false },
    },

    // Verification, Featured, Demo flags
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected'],
      default: 'pending',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDemoProfile: {
      type: Boolean,
      default: false,
      index: true,
    },
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completedSteps: [{ type: Number }],
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Compound search indexes for discovery queries
matrimonyProfileSchema.index({
  'basicInfo.gender': 1,
  'basicInfo.age': 1,
  'religionInfo.religion': 1,
  'locationInfo.state': 1,
  'locationInfo.city': 1,
});
matrimonyProfileSchema.index({ createdAt: -1 });
matrimonyProfileSchema.index({ fullName: 'text', 'careerInfo.occupation': 'text', 'locationInfo.city': 'text', 'religionInfo.caste': 'text' });

module.exports = mongoose.model('MatrimonyProfile', matrimonyProfileSchema);
