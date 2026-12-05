const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const MatrimonyProfile = require('../models/MatrimonyProfile');
const Membership = require('../models/Membership');
const Interest = require('../models/Interest');
const Shortlist = require('../models/Shortlist');
const ProfileView = require('../models/ProfileView');
const Notification = require('../models/Notification');
const SuccessStory = require('../models/SuccessStory');
const PlatformOption = require('../models/PlatformOption');
const { DEFAULT_OPTIONS } = require('../utils/constants');
const { cmToFeetInches, computeProfileCompletion } = require('../utils/helpers');

const BRIDE_PHOTOS = [
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1616766098956-c81f12114571?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=700&q=80',
];

const GROOM_PHOTOS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80',
];

const BRIDE_NAMES = [
  'Ananya Kulkarni',
  'Spoorthi Hegde',
  'Niharika Gowda',
  'Meghana Shetty',
  'Aishwarya Deshpande',
  'Divya Nadkarni',
  'Pooja Bhat',
  'Sahana Patil',
  'Kavya Rao',
  'Shraddha Kamath',
  'Rakshitha Nayak',
  'Apoorva Joshi',
  'Zoya Merchant',
  'Ayesha Siddiqui',
  'Rebecca Dsouza',
  'Rachel Fernandes',
  'Nandini Murthy',
  'Vaishnavi Shenoy',
  'Sinchana Urs',
  'Shreya Jain',
  'Pragathi Kini',
  'Deepika Pai',
  'Harshitha Alva',
  'Tanvi Prabhu',
  'Keerthana Iyengar',
];

const GROOM_NAMES = [
  'Karthik Hegde',
  'Rohan Deshpande',
  'Vikramaditya Gowda',
  'Siddharth Shetty',
  'Pranav Kulkarni',
  'Adithya Bhat',
  'Nikhil Patil',
  'Arjun Rao',
  'Abhishek Kamath',
  'Varun Nayak',
  'Samarth Joshi',
  'Chandan Nadkarni',
  'Farhan Sheikh',
  'Zaid Ansari',
  'Aaron Lobo',
  'Daniel Pereira',
  'Darshan Murthy',
  'Shashank Shenoy',
  'Tejas Urs',
  'Rishabh Jain',
  'Akshay Kini',
  'Gaurav Pai',
  'Prateek Alva',
  'Suhas Prabhu',
  'Harish Iyengar',
];

const KARNATAKA_HUBS = [
  { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
  { city: 'Hubballi', district: 'Dharwad', state: 'Karnataka' },
  { city: 'Dharwad', district: 'Dharwad', state: 'Karnataka' },
  { city: 'Sirsi', district: 'Uttara Kannada', state: 'Karnataka' },
  { city: 'Mysuru', district: 'Mysuru', state: 'Karnataka' },
  { city: 'Mangaluru', district: 'Dakshina Kannada', state: 'Karnataka' },
  { city: 'Udupi', district: 'Udupi', state: 'Karnataka' },
  { city: 'Belagavi', district: 'Belagavi', state: 'Karnataka' },
  { city: 'Shivamogga', district: 'Shivamogga', state: 'Karnataka' },
  { city: 'Tumakuru', district: 'Tumakuru', state: 'Karnataka' },
  { city: 'Davanagere', district: 'Davanagere', state: 'Karnataka' },
  { city: 'Madikeri', district: 'Kodagu', state: 'Karnataka' },
];

const RELIGION_CLUSTERS = [
  { religion: 'Hindu', caste: 'Havyaka Brahmin', community: 'Brahmin', tongue: 'Kannada', diet: 'Vegetarian' },
  { religion: 'Hindu', caste: 'Lingayat', community: 'Lingayat', tongue: 'Kannada', diet: 'Vegetarian' },
  { religion: 'Hindu', caste: 'Vokkaliga', community: 'Vokkaliga', tongue: 'Kannada', diet: 'Non-Vegetarian' },
  { religion: 'Hindu', caste: 'Bunt', community: 'Bunt', tongue: 'Tulu', diet: 'Non-Vegetarian' },
  { religion: 'Hindu', caste: 'Gowda Saraswat Brahmin', community: 'Saraswat Brahmin', tongue: 'Konkani', diet: 'Vegetarian' },
  { religion: 'Muslim', caste: 'Sunni', community: 'Sunni', tongue: 'Urdu', diet: 'Non-Vegetarian' },
  { religion: 'Christian', caste: 'Roman Catholic', community: 'Roman Catholic', tongue: 'Konkani', diet: 'Non-Vegetarian' },
  { religion: 'Jain', caste: 'Digambara', community: 'Digambara', tongue: 'Kannada', diet: 'Jain' },
  { religion: 'Hindu', caste: 'Kodava', community: 'Gowda', tongue: 'Kodava', diet: 'Non-Vegetarian' },
  { religion: 'Hindu', caste: 'Madhwa Brahmin', community: 'Madhwa', tongue: 'Kannada', diet: 'Vegetarian' },
];

const CAREERS = [
  { qual: 'B.E. / B.Tech', field: 'Computer Science', occ: 'Senior Software Engineer', company: 'Infosys', emp: 'Private Sector', income: 22 },
  { qual: 'M.Tech', field: 'Data Science & AI', occ: 'Machine Learning Engineer', company: 'Flipkart', emp: 'Private Sector', income: 30 },
  { qual: 'MBA', field: 'Finance & Strategy', occ: 'Investment Analyst', company: 'Goldman Sachs Bengaluru', emp: 'Private Sector', income: 28 },
  { qual: 'MBBS, MD', field: 'Internal Medicine', occ: 'Consultant Physician', company: 'Manipal Hospitals', emp: 'Doctor / Healthcare', income: 26 },
  { qual: 'B.Arch', field: 'Sustainable Architecture', occ: 'Principal Architect', company: 'Studio Malnad', emp: 'Business / Self-Employed', income: 18 },
  { qual: 'CA', field: 'Chartered Accountancy', occ: 'Audit & Tax Partner', company: 'Deloitte India', emp: 'Private Sector', income: 24 },
  { qual: 'M.Sc.', field: 'Biotechnology', occ: 'Research Scientist', company: 'Biocon', emp: 'Academic / Research', income: 15 },
  { qual: 'B.Com, MBA', field: 'Product Management', occ: 'Lead Product Manager', company: 'Razorpay', emp: 'Private Sector', income: 32 },
  { qual: 'B.E.', field: 'Civil Engineering', occ: 'Assistant Executive Engineer', company: 'Karnataka PWD', emp: 'Government / PSU', income: 12 },
  { qual: 'BDS, MDS', field: 'Orthodontics', occ: 'Dental Surgeon', company: 'KMC Manipal', emp: 'Doctor / Healthcare', income: 20 },
];

const HOBBY_SETS = [
  ['Classical Music', 'Trekking in Western Ghats', 'Reading', 'Filter Coffee'],
  ['Carnatic Vocal', 'Badminton', 'Travel Photography', 'Cooking'],
  ['Yoga & Wellness', 'Kannada Literature', 'Cycling', 'Gardening'],
  ['Acoustic Guitar', 'Road Trips', 'Board Games', 'Volunteering'],
  ['Bharatanatyam', 'Sketching', 'Culinary Arts', 'Cinema'],
];

const SAMPLE_STORIES = [
  {
    coupleNames: 'Aarav & Nandini',
    location: 'Bengaluru & Sirsi, Karnataka',
    marriedDate: 'November 2025',
    quote:
      'What began as a thoughtful interest note about our shared love for Malnad coffee and Carnatic music turned into the warmest family celebration in Bengaluru.',
    imageUrl:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
    isPublished: true,
  },
  {
    coupleNames: 'Siddharth & Kavya',
    location: 'Mysuru & Mangaluru, Karnataka',
    marriedDate: 'January 2026',
    quote:
      'Both our families appreciated how transparent and respectful WedVibe felt. Within three weeks of matching, our parents met in Mysuru and knew it was meant to be.',
    imageUrl:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
    isPublished: true,
  },
  {
    coupleNames: 'Pranav & Spoorthi',
    location: 'Hubballi & Dharwad, Karnataka',
    marriedDate: 'February 2026',
    quote:
      'Finding someone grounded who balances career ambition with family traditions felt effortless once our preferences matched on WedVibe.',
    imageUrl:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
    isPublished: true,
  },
];

const buildDemoProfiles = async () => {
  const demoPasswordHash = await bcrypt.hash('DemoProfile!WedVibe2026', 10);
  const profilesData = [];

  // 25 Brides + 25 Grooms = 50 realistic Karnataka & Indian profiles
  for (let i = 0; i < 50; i++) {
    const isFemale = i < 25;
    const idx = isFemale ? i : i - 25;
    const fullName = isFemale ? BRIDE_NAMES[idx] : GROOM_NAMES[idx];
    const gender = isFemale ? 'Female' : 'Male';
    const age = isFemale ? 23 + (idx % 8) : 26 + (idx % 9);
    const birthYear = new Date().getFullYear() - age;
    const dob = new Date(birthYear, idx % 12, 8 + (idx % 19));
    const heightCm = isFemale ? 156 + (idx % 14) : 170 + (idx % 16);

    // Offset groom hubs/religions slightly so diverse matches span across cities
    const loc = KARNATAKA_HUBS[(isFemale ? idx : idx + 3) % KARNATAKA_HUBS.length];
    const rel = RELIGION_CLUSTERS[(isFemale ? idx : idx) % RELIGION_CLUSTERS.length];
    const career = CAREERS[(isFemale ? idx : idx + 2) % CAREERS.length];
    const hobbies = HOBBY_SETS[idx % HOBBY_SETS.length];
    const photoUrl = isFemale
      ? `https://picsum.photos/seed/bride-${idx + 1}/700/900`
      : `https://picsum.photos/seed/groom-${idx + 1}/700/900`;

    const email = `demo.${gender.toLowerCase()}.${idx + 1}@demo.wedvibe.local`;
    const plan = idx % 8 === 0 ? 'platinum' : idx % 4 === 0 ? 'gold' : 'free';

    profilesData.push({
      user: {
        fullName,
        email,
        mobile: `+91 98${String(10000000 + i * 13791).slice(0, 8)}`,
        passwordHash: demoPasswordHash,
        gender,
        dateOfBirth: dob,
        accountType: idx % 3 === 0 ? 'Parent' : 'Self',
        isEmailVerified: false,
        profileCompleted: true,
        membershipPlan: plan,
        avatarUrl: photoUrl,
        isDemo: true,
        isDemoAccount: true,
      },
      profile: {
        profileCode: `WVD${1001 + i}`,
        fullName,
        basicInfo: {
          profileCreatedBy: idx % 3 === 0 ? 'Parent' : 'Self',
          gender,
          dateOfBirth: dob,
          age,
          heightCm,
          heightLabel: cmToFeetInches(heightCm),
          weightKg: isFemale ? 52 + (idx % 12) : 68 + (idx % 15),
          maritalStatus: idx === 23 ? 'Divorced' : 'Never Married',
          physicalStatus: 'Normal',
          bloodGroup: ['O+', 'A+', 'B+', 'AB+'][idx % 4],
        },
        religionInfo: {
          religion: rel.religion,
          caste: rel.caste,
          subCaste: rel.community,
          motherTongue: rel.tongue,
          community: rel.community,
          manglikStatus:
            rel.religion === 'Hindu' ? (idx % 5 === 0 ? 'Anshik' : 'No') : 'Not Applicable',
        },
        careerInfo: {
          highestQualification: career.qual,
          collegeUniversity:
            idx % 2 === 0 ? 'RV College of Engineering, Bengaluru' : 'NITK Surathkal',
          educationField: career.field,
          occupation: career.occ,
          companyName: career.company,
          annualIncomeLakhs: career.income,
          annualIncomeLabel: `₹${career.income} Lakhs / year`,
          workingLocation: loc.city,
          employmentType: career.emp,
        },
        familyInfo: {
          fatherName: `Sri ${fullName.split(' ')[1]} Senior`,
          fatherOccupation: idx % 2 === 0 ? 'Retired Bank Manager' : 'Business Owner',
          motherName: `Smt. ${['Lakshmi', 'Suma', 'Radha', 'Geetha', 'Shobha'][idx % 5]}`,
          motherOccupation: idx % 3 === 0 ? 'School Teacher' : 'Homemaker',
          brothersCount: idx % 2,
          sistersCount: (idx + 1) % 2,
          marriedSiblings: idx % 2,
          familyType: idx % 3 === 0 ? 'Joint' : 'Nuclear',
          familyValues: ['Moderate', 'Traditional', 'Liberal'][idx % 3],
          familyStatus: idx % 2 === 0 ? 'Upper Middle Class' : 'Middle Class',
          nativePlace: loc.city,
          familyDescription: `Warm, close-knit family rooted in ${loc.city}, Karnataka, valuing education, humility, and cultural traditions.`,
        },
        lifestyleInfo: {
          diet: rel.diet,
          smoking: 'No',
          drinking: idx % 4 === 0 ? 'Socially' : 'No',
          hobbies,
          interests: ['Travel', 'Family Gatherings', 'Wellness'],
          languagesKnown: Array.from(new Set([rel.tongue, 'Kannada', 'English', 'Hindi'])),
          aboutMe: `Hello! I am ${fullName.split(' ')[0]}, currently working as a ${career.occ} at ${career.company} in ${loc.city}. I value genuine conversations, family warmth, weekend drives across Karnataka, and building a respectful lifelong partnership.`,
        },
        locationInfo: {
          country: 'India',
          state: loc.state,
          district: loc.district,
          city: loc.city,
          currentLocation: `${loc.city}, ${loc.state}`,
          nativePlace: loc.city,
        },
        partnerPreferences: {
          ageMin: isFemale ? age : Math.max(21, age - 5),
          ageMax: isFemale ? age + 5 : age + 1,
          heightMinCm: isFemale ? 168 : 152,
          heightMaxCm: isFemale ? 190 : 172,
          maritalStatus: ['Never Married'],
          religion: [rel.religion],
          caste: [rel.caste, rel.community],
          motherTongue: [rel.tongue, 'Kannada'],
          education: [career.qual, 'MBA', 'B.E. / B.Tech'],
          minIncomeLakhs: 10,
          country: ['India'],
          state: ['Karnataka'],
          city: [loc.city, 'Bengaluru', 'Mysuru', 'Hubballi', 'Sirsi'],
          diet: [rel.diet],
          lifestyleNotes: 'Kind, career-oriented, and family-loving partner.',
          familyNotes: 'Respectful and warm family values.',
        },
        photos: [{ url: photoUrl, isPrimary: true }],
        primaryPhoto: photoUrl,
        verificationStatus: 'unverified',
        isFeatured: idx < 6,
        isDemo: true,
        isDemoProfile: true,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
      },
    });
  }

  return profilesData;
};

const removeRamProfile = async () => {
  const ramProfiles = await MatrimonyProfile.find({ fullName: /^ram$/i });
  if (ramProfiles.length === 0) return 0;

  let removedCount = 0;
  for (const prof of ramProfiles) {
    const userId = prof.user;
    await Promise.all([
      MatrimonyProfile.deleteOne({ _id: prof._id }),
      Interest.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] }),
      Shortlist.deleteMany({ $or: [{ user: userId }, { targetUser: userId }, { targetProfile: prof._id }] }),
      ProfileView.deleteMany({ $or: [{ viewer: userId }, { viewedUser: userId }, { viewedProfile: prof._id }] }),
      Notification.deleteMany({ $or: [{ recipient: userId }, { actor: userId }] }),
    ]);

    // Only delete the user record if it was a demo user; preserve genuine registered accounts
    const linkedUser = await User.findById(userId);
    if (linkedUser) {
      if (linkedUser.isDemo || linkedUser.isDemoAccount) {
        await Membership.deleteOne({ user: userId });
        await User.deleteOne({ _id: userId });
      } else {
        linkedUser.profileCompleted = false;
        await linkedUser.save();
      }
    }
    removedCount++;
  }
  return removedCount;
};

const run = async () => {
  try {
    await connectDB();

    const removedRam = await removeRamProfile();
    if (removedRam > 0) {
      console.log(`Removed ${removedRam} existing "Ram" profile(s) without deleting genuine users.`);
    }

    // Remove older extra demo profiles beyond 25 brides + 25 grooms if previously seeded
    const demoData = await buildDemoProfiles();
    const validDemoEmails = new Set(demoData.map((d) => d.user.email));
    const staleDemos = await User.find({
      $or: [{ isDemo: true }, { isDemoAccount: true }],
      email: { $nin: Array.from(validDemoEmails) },
    }).select('_id');

    if (staleDemos.length > 0) {
      const staleIds = staleDemos.map((u) => u._id);
      await Promise.all([
        MatrimonyProfile.deleteMany({ user: { $in: staleIds } }),
        Membership.deleteMany({ user: { $in: staleIds } }),
        User.deleteMany({ _id: { $in: staleIds } }),
      ]);
    }

    await PlatformOption.findOneAndUpdate(
      { key: 'default' },
      { $set: { key: 'default', ...DEFAULT_OPTIONS } },
      { upsert: true }
    );

    const existingStories = await SuccessStory.countDocuments();
    if (existingStories === 0) {
      await SuccessStory.insertMany(SAMPLE_STORIES);
    }

    let createdCount = 0;
    let updatedCount = 0;

    for (const item of demoData) {
      let user = await User.findOne({ email: item.user.email });
      if (!user) {
        user = await User.create(item.user);
        await Membership.create({
          user: user._id,
          plan: item.user.membershipPlan,
          interestLimit:
            item.user.membershipPlan === 'platinum'
              ? 500
              : item.user.membershipPlan === 'gold'
                ? 50
                : 5,
        });
        createdCount++;
      } else {
        user.isDemo = true;
        user.isDemoAccount = true;
        user.fullName = item.user.fullName;
        await user.save();
      }

      const existingProfile = await MatrimonyProfile.findOne({ user: user._id });
      if (!existingProfile) {
        const profile = new MatrimonyProfile({
          ...item.profile,
          user: user._id,
        });
        profile.completionPercentage = computeProfileCompletion(profile);
        await profile.save();
      } else {
        existingProfile.isDemo = true;
        existingProfile.isDemoProfile = true;
        existingProfile.completionPercentage = computeProfileCompletion(existingProfile);
        await existingProfile.save();
        updatedCount++;
      }
    }

    console.log(
      `Seed complete! Created ${createdCount} new demo profiles, verified ${updatedCount} existing demo profiles (25 Brides + 25 Grooms = 50 total demo profiles with isDemo: true).`
    );
    process.exit(0);
  } catch (err) {
    console.error('Seed profiles failed:', err);
    process.exit(1);
  }
};

module.exports = { buildDemoProfiles, removeRamProfile };

if (require.main === module) {
  run();
}
