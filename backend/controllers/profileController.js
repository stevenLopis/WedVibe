const MatrimonyProfile = require('../models/MatrimonyProfile');
const User = require('../models/User');
const Interest = require('../models/Interest');
const Shortlist = require('../models/Shortlist');
const Block = require('../models/Block');
const Match = require('../models/Match');
const ProfileView = require('../models/ProfileView');
const {
  calculateAge,
  cmToFeetInches,
  computeProfileCompletion,
  computeCompatibility,
  generateProfileCode,
  makePairKey,
} = require('../utils/helpers');
const { uploadImageBuffer, deleteCloudinaryImage } = require('../services/cloudinaryService');
const { createNotification } = require('../services/notificationService');

const sanitizeProfileForViewer = (profileDoc, viewerUser, options = {}) => {
  const obj = profileDoc.toObject ? profileDoc.toObject() : { ...profileDoc };
  const isOwner = viewerUser && String(obj.user?._id || obj.user) === String(viewerUser._id);
  const isMatched = Boolean(options.isMatched);

  if (isOwner) return obj;

  const privacy = obj.privacySettings || {};

  // Hide contact-like details from user subdoc
  if (obj.user && typeof obj.user === 'object') {
    const safeUser = {
      _id: obj.user._id,
      fullName: obj.user.fullName,
      membershipPlan: obj.user.membershipPlan,
      isOnline: obj.user.isOnline,
      lastSeen: obj.user.lastSeen,
      isEmailVerified: obj.user.isEmailVerified,
      isDemoAccount: obj.user.isDemoAccount,
    };
    if (isMatched && privacy.showContactToMatches) {
      safeUser.email = obj.user.email;
      safeUser.mobile = obj.user.mobile;
    }
    obj.user = safeUser;
  }

  // Photo privacy
  if (privacy.photoVisibility === 'accepted' && !isMatched) {
    obj.photos = [];
    obj.primaryPhoto = '';
    obj.photosHidden = true;
  } else if (privacy.photoVisibility === 'registered' && !viewerUser) {
    obj.photos = [];
    obj.primaryPhoto = '';
    obj.photosHidden = true;
  }

  // Income privacy
  if (privacy.showIncome === false && obj.careerInfo) {
    obj.careerInfo.annualIncomeLakhs = null;
    obj.careerInfo.annualIncomeLabel = 'Shared upon match';
  }

  // Family details privacy
  if (privacy.showFamilyDetails === false && obj.familyInfo) {
    obj.familyInfo = {
      familyType: obj.familyInfo.familyType,
      familyValues: obj.familyInfo.familyValues,
      nativePlace: obj.familyInfo.nativePlace,
      hiddenByOwner: true,
    };
  }

  return obj;
};

const getBlockedUserIds = async (userId) => {
  if (!userId) return [];
  const blocks = await Block.find({
    $or: [{ blocker: userId }, { blocked: userId }],
  });
  const ids = new Set();
  blocks.forEach((b) => {
    ids.add(String(b.blocker) === String(userId) ? String(b.blocked) : String(b.blocker));
  });
  return Array.from(ids);
};

const createOrUpdateProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const payload = req.body;

    let profile = await MatrimonyProfile.findOne({ user: userId });

    const basicInfo = {
      ...(profile?.basicInfo?.toObject?.() || profile?.basicInfo || {}),
      ...(payload.basicInfo || {}),
    };

    if (!basicInfo.gender && req.user.gender) basicInfo.gender = req.user.gender;
    if (!basicInfo.dateOfBirth && req.user.dateOfBirth) basicInfo.dateOfBirth = req.user.dateOfBirth;

    if (basicInfo.dateOfBirth) {
      basicInfo.age = calculateAge(basicInfo.dateOfBirth);
    }
    if (basicInfo.heightCm) {
      basicInfo.heightLabel = cmToFeetInches(Number(basicInfo.heightCm));
    }

    const updateData = {
      user: userId,
      fullName: payload.fullName || profile?.fullName || req.user.fullName,
      basicInfo,
      religionInfo: {
        ...(profile?.religionInfo?.toObject?.() || {}),
        ...(payload.religionInfo || {}),
      },
      careerInfo: {
        ...(profile?.careerInfo?.toObject?.() || {}),
        ...(payload.careerInfo || {}),
      },
      familyInfo: {
        ...(profile?.familyInfo?.toObject?.() || {}),
        ...(payload.familyInfo || {}),
      },
      lifestyleInfo: {
        ...(profile?.lifestyleInfo?.toObject?.() || {}),
        ...(payload.lifestyleInfo || {}),
      },
      locationInfo: {
        ...(profile?.locationInfo?.toObject?.() || {}),
        ...(payload.locationInfo || {}),
      },
      partnerPreferences: {
        ...(profile?.partnerPreferences?.toObject?.() || {}),
        ...(payload.partnerPreferences || {}),
      },
    };

    if (payload.privacySettings) {
      updateData.privacySettings = {
        ...(profile?.privacySettings?.toObject?.() || {}),
        ...payload.privacySettings,
      };
    }

    if (Array.isArray(payload.completedSteps)) {
      const existingSteps = profile?.completedSteps || [];
      updateData.completedSteps = Array.from(new Set([...existingSteps, ...payload.completedSteps])).sort(
        (a, b) => a - b
      );
    }

    if (!profile) {
      updateData.profileCode = generateProfileCode();
      profile = new MatrimonyProfile(updateData);
    } else {
      Object.assign(profile, updateData);
    }

    profile.completionPercentage = computeProfileCompletion(profile);
    await profile.save();

    const shouldMarkComplete =
      Boolean(payload.markCompleted) ||
      profile.completionPercentage >= 65 ||
      (profile.completedSteps && profile.completedSteps.length >= 6);

    await User.findByIdAndUpdate(userId, {
      fullName: profile.fullName,
      gender: profile.basicInfo?.gender || req.user.gender,
      dateOfBirth: profile.basicInfo?.dateOfBirth || req.user.dateOfBirth,
      profileCompleted: shouldMarkComplete || req.user.profileCompleted,
      ...(profile.primaryPhoto ? { avatarUrl: profile.primaryPhoto } : {}),
    });

    return res.status(200).json({
      success: true,
      message: 'Profile saved successfully.',
      profile,
      profileCompleted: shouldMarkComplete || req.user.profileCompleted,
    });
  } catch (err) {
    next(err);
  }
};

const updateProfileById = async (req, res, next) => {
  try {
    const profile = await MatrimonyProfile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }
    if (String(profile.user) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this profile.' });
    }
    req.body.user = profile.user;
    return createOrUpdateProfile(req, res, next);
  } catch (err) {
    next(err);
  }
};

const getMyProfile = async (req, res, next) => {
  try {
    const profile = await MatrimonyProfile.findOne({ user: req.user._id }).populate(
      'user',
      'fullName email mobile gender dateOfBirth membershipPlan isEmailVerified profileCompleted avatarUrl'
    );
    return res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
};

const browseProfiles = async (req, res, next) => {
  try {
    const {
      gender,
      ageMin,
      ageMax,
      heightMin,
      heightMax,
      religion,
      caste,
      motherTongue,
      education,
      occupation,
      maritalStatus,
      minIncome,
      state,
      city,
      diet,
      search,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};
    const excludedUsers = [];

    if (req.user) {
      excludedUsers.push(req.user._id);
      const blocked = await getBlockedUserIds(req.user._id);
      blocked.forEach((id) => excludedUsers.push(id));
    }

    let myProfile = null;
    if (req.user) {
      myProfile = await MatrimonyProfile.findOne({ user: req.user._id });
    }

    // Only active, non-suspended users
    const activeUsers = await User.find({
      isActive: true,
      isSuspended: false,
      role: 'user',
      ...(excludedUsers.length > 0 ? { _id: { $nin: excludedUsers } } : {}),
    }).select('_id');

    query.user = { $in: activeUsers.map((u) => u._id) };

    if (!req.user) {
      query['privacySettings.profileVisibility'] = 'all';
    } else {
      query['privacySettings.profileVisibility'] = { $in: ['all', 'registered'] };
    }

    // Gender-based matching: logged-in grooms discover brides, brides discover grooms by default
    let effectiveGender = gender;
    if (!effectiveGender && req.user) {
      const myGender = myProfile?.basicInfo?.gender || req.user.gender;
      if (myGender === 'Male') effectiveGender = 'Female';
      else if (myGender === 'Female') effectiveGender = 'Male';
    }
    if (effectiveGender && effectiveGender !== 'all') {
      query['basicInfo.gender'] = effectiveGender;
    }
    if (ageMin || ageMax) {
      query['basicInfo.age'] = {};
      if (ageMin) query['basicInfo.age'].$gte = Number(ageMin);
      if (ageMax) query['basicInfo.age'].$lte = Number(ageMax);
    }
    if (heightMin || heightMax) {
      query['basicInfo.heightCm'] = {};
      if (heightMin) query['basicInfo.heightCm'].$gte = Number(heightMin);
      if (heightMax) query['basicInfo.heightCm'].$lte = Number(heightMax);
    }
    if (religion) query['religionInfo.religion'] = new RegExp(`^${religion}$`, 'i');
    if (caste) {
      const rxCaste = new RegExp(caste, 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [{ 'religionInfo.caste': rxCaste }, { 'religionInfo.community': rxCaste }],
      });
    }
    if (motherTongue) query['religionInfo.motherTongue'] = new RegExp(motherTongue, 'i');
    if (education) query['careerInfo.highestQualification'] = new RegExp(education, 'i');
    if (occupation) query['careerInfo.occupation'] = new RegExp(occupation, 'i');
    if (maritalStatus) query['basicInfo.maritalStatus'] = maritalStatus;
    if (minIncome) query['careerInfo.annualIncomeLakhs'] = { $gte: Number(minIncome) };
    if (state) query['locationInfo.state'] = new RegExp(state, 'i');
    if (city) query['locationInfo.city'] = new RegExp(city, 'i');
    if (diet) query['lifestyleInfo.diet'] = diet;

    if (search) {
      const rx = new RegExp(search.trim(), 'i');
      query.$or = [
        { fullName: rx },
        { profileCode: rx },
        { 'careerInfo.occupation': rx },
        { 'locationInfo.city': rx },
        { 'religionInfo.caste': rx },
        { 'religionInfo.religion': rx },
      ];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(48, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    let profiles = [];
    let total = 0;

    if (sort === 'relevance' && req.user) {
      const allMatched = await MatrimonyProfile.find(query).populate(
        'user',
        'fullName membershipPlan isOnline lastSeen isEmailVerified isDemo isDemoAccount'
      );
      total = allMatched.length;
      const scored = allMatched.map((p) => {
        const { score, reasons } = computeCompatibility(myProfile, p, req.user);
        return { profile: p, score, reasons };
      });
      scored.sort((a, b) => b.score - a.score);
      profiles = scored.slice(skip, skip + limitNum);
    } else {
      total = await MatrimonyProfile.countDocuments(query);
      const docs = await MatrimonyProfile.find(query)
        .populate('user', 'fullName membershipPlan isOnline lastSeen isEmailVerified isDemo isDemoAccount')
        .sort({ isFeatured: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

      profiles = docs.map((p) => {
        const { score, reasons } = req.user
          ? computeCompatibility(myProfile, p, req.user)
          : { score: null, reasons: [] };
        return { profile: p, score, reasons };
      });
    }

    // Fetch user's shortlist & interests for status badges
    let shortlistSet = new Set();
    let interestMap = new Map();
    let matchSet = new Set();

    if (req.user) {
      const [shortlists, interests, matches] = await Promise.all([
        Shortlist.find({ user: req.user._id }).select('targetUser'),
        Interest.find({
          $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        }),
        Match.find({ users: req.user._id, status: 'active' }).select('users'),
      ]);

      shortlistSet = new Set(shortlists.map((s) => String(s.targetUser)));
      interests.forEach((i) => {
        const otherId =
          String(i.sender) === String(req.user._id) ? String(i.receiver) : String(i.sender);
        interestMap.set(otherId, {
          id: i._id,
          status: i.status,
          direction: String(i.sender) === String(req.user._id) ? 'sent' : 'received',
        });
      });
      matches.forEach((m) => {
        m.users.forEach((u) => {
          if (String(u) !== String(req.user._id)) matchSet.add(String(u));
        });
      });
    }

    const items = profiles.map(({ profile, score, reasons }) => {
      const targetUserId = String(profile.user?._id || profile.user);
      const isMatched = matchSet.has(targetUserId);
      const sanitized = sanitizeProfileForViewer(profile, req.user, { isMatched });
      return {
        ...sanitized,
        compatibilityScore: score,
        compatibilityReasons: reasons,
        isShortlisted: shortlistSet.has(targetUserId),
        interestStatus: interestMap.get(targetUserId) || null,
        isMatched,
      };
    });

    return res.json({
      success: true,
      profiles: items,
      appliedGender: effectiveGender || 'all',
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getRecommendedMatches = async (req, res, next) => {
  try {
    const myProfile = await MatrimonyProfile.findOne({ user: req.user._id });
    const blocked = await getBlockedUserIds(req.user._id);
    const excludedIds = [req.user._id, ...blocked];

    const myGender = myProfile?.basicInfo?.gender || req.user.gender;
    const preferredGender =
      myGender === 'Male'
        ? 'Female'
        : myGender === 'Female'
          ? 'Male'
          : null;

    const activeUsers = await User.find({
      isActive: true,
      isSuspended: false,
      role: 'user',
      _id: { $nin: excludedIds },
    }).select('_id');

    const query = {
      user: { $in: activeUsers.map((u) => u._id) },
      ...(preferredGender ? { 'basicInfo.gender': preferredGender } : {}),
    };

    const candidates = await MatrimonyProfile.find(query)
      .populate('user', 'fullName membershipPlan isOnline lastSeen isEmailVerified isDemo isDemoAccount')
      .limit(120);

    const [shortlists, interests, matches] = await Promise.all([
      Shortlist.find({ user: req.user._id }).select('targetUser'),
      Interest.find({ $or: [{ sender: req.user._id }, { receiver: req.user._id }] }),
      Match.find({ users: req.user._id, status: 'active' }).select('users'),
    ]);

    const shortlistSet = new Set(shortlists.map((s) => String(s.targetUser)));
    const matchSet = new Set();
    matches.forEach((m) =>
      m.users.forEach((u) => {
        if (String(u) !== String(req.user._id)) matchSet.add(String(u));
      })
    );
    const interestMap = new Map();
    interests.forEach((i) => {
      const other = String(i.sender) === String(req.user._id) ? String(i.receiver) : String(i.sender);
      interestMap.set(other, {
        id: i._id,
        status: i.status,
        direction: String(i.sender) === String(req.user._id) ? 'sent' : 'received',
      });
    });

    const enriched = candidates.map((p) => {
      const targetUserId = String(p.user?._id || p.user);
      const { score, reasons } = computeCompatibility(myProfile, p, req.user);
      const isMatched = matchSet.has(targetUserId);
      return {
        ...sanitizeProfileForViewer(p, req.user, { isMatched }),
        compatibilityScore: score,
        compatibilityReasons: reasons,
        isShortlisted: shortlistSet.has(targetUserId),
        interestStatus: interestMap.get(targetUserId) || null,
        isMatched,
      };
    });

    const sortedByCompatibility = [...enriched].sort(
      (a, b) => b.compatibilityScore - a.compatibilityScore
    );

    const bestMatches = sortedByCompatibility.slice(0, 8);
    const recommendedForYou = sortedByCompatibility.slice(0, 12);

    const recentlyJoined = [...enriched]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);

    const highEdRegex = /(m\.tech|mba|mbbs|md|mds|ca|ph\.d|m\.sc|ll\.m|b\.arch)/i;
    const highlyEducated = sortedByCompatibility
      .filter((p) => highEdRegex.test(p.careerInfo?.highestQualification || ''))
      .slice(0, 8);

    const professionals = sortedByCompatibility
      .filter((p) => Boolean(p.careerInfo?.occupation) && p.careerInfo?.employmentType !== 'Not Working')
      .slice(0, 8);

    const myCity = (myProfile?.locationInfo?.city || '').toLowerCase();
    const myState = (myProfile?.locationInfo?.state || 'Karnataka').toLowerCase();
    const nearby = sortedByCompatibility
      .filter((p) => {
        const c = (p.locationInfo?.city || '').toLowerCase();
        const s = (p.locationInfo?.state || '').toLowerCase();
        return (myCity && c === myCity) || (myState && s === myState);
      })
      .slice(0, 8);

    return res.json({
      success: true,
      preferredGender,
      bestMatches,
      highlyCompatible: bestMatches,
      recommendedForYou,
      recentlyJoined,
      highlyEducated,
      professionals,
      nearby,
    });
  } catch (err) {
    next(err);
  }
};

const getProfileById = async (req, res, next) => {
  try {
    const id = req.params.id;
    let profile = await MatrimonyProfile.findOne({
      $or: [{ _id: id }, { user: id }],
    }).populate('user', 'fullName email mobile membershipPlan isOnline lastSeen isEmailVerified isDemoAccount');

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Matrimonial profile not found.' });
    }

    const targetUserId = String(profile.user._id || profile.user);
    const isOwner = req.user && String(req.user._id) === targetUserId;

    if (req.user && !isOwner) {
      const blocked = await Block.findOne({
        $or: [
          { blocker: req.user._id, blocked: targetUserId },
          { blocker: targetUserId, blocked: req.user._id },
        ],
      });
      if (blocked) {
        return res.status(403).json({ success: false, message: 'Profile is unavailable.' });
      }
    }

    let isMatched = false;
    let isShortlisted = false;
    let interestStatus = null;
    let matchId = null;
    let conversationId = null;
    let compatibility = { score: null, reasons: [] };

    if (req.user && !isOwner) {
      const pairKey = makePairKey(req.user._id, targetUserId);
      const [matchDoc, shortlistDoc, interestDoc, myProfile] = await Promise.all([
        Match.findOne({ pairKey, status: 'active' }),
        Shortlist.findOne({ user: req.user._id, targetUser: targetUserId }),
        Interest.findOne({
          $or: [
            { sender: req.user._id, receiver: targetUserId },
            { sender: targetUserId, receiver: req.user._id },
          ],
        }),
        MatrimonyProfile.findOne({ user: req.user._id }),
      ]);

      isMatched = Boolean(matchDoc);
      matchId = matchDoc?._id || null;
      conversationId = matchDoc?.conversation || null;
      isShortlisted = Boolean(shortlistDoc);

      if (interestDoc) {
        interestStatus = {
          id: interestDoc._id,
          status: interestDoc.status,
          direction: String(interestDoc.sender) === String(req.user._id) ? 'sent' : 'received',
        };
      }

      if (myProfile) {
        compatibility = computeCompatibility(myProfile, profile);
      }

      // Record profile view (debounce once per 6 hours)
      const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
      const recentView = await ProfileView.findOne({
        viewer: req.user._id,
        viewedUser: targetUserId,
        viewedAt: { $gte: sixHoursAgo },
      });

      if (!recentView) {
        await ProfileView.create({
          viewer: req.user._id,
          viewedUser: targetUserId,
          viewedProfile: profile._id,
        });
        await MatrimonyProfile.findByIdAndUpdate(profile._id, { $inc: { viewsCount: 1 } });
        await createNotification({
          recipient: targetUserId,
          actor: req.user._id,
          type: 'profile_viewed',
          title: 'Someone viewed your profile',
          message: `${req.user.fullName} visited your matrimonial profile.`,
          link: `/profiles/${req.user._id}`,
        });
      }
    }

    const sanitized = sanitizeProfileForViewer(profile, req.user, { isMatched });

    return res.json({
      success: true,
      profile: {
        ...sanitized,
        compatibilityScore: compatibility.score,
        compatibilityReasons: compatibility.reasons,
        isShortlisted,
        interestStatus,
        isMatched,
        matchId,
        conversationId,
      },
    });
  } catch (err) {
    next(err);
  }
};

const uploadPhotos = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one image.' });
    }

    let profile = await MatrimonyProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = await MatrimonyProfile.create({
        user: req.user._id,
        fullName: req.user.fullName,
        profileCode: generateProfileCode(),
        basicInfo: {
          gender: req.user.gender || 'Female',
          dateOfBirth: req.user.dateOfBirth || new Date('1998-01-01'),
          age: calculateAge(req.user.dateOfBirth || '1998-01-01'),
        },
      });
    }

    const uploaded = [];
    for (const file of req.files) {
      const result = await uploadImageBuffer(file.buffer, 'wedvibe/profiles');
      const isFirst = profile.photos.length === 0 && uploaded.length === 0;
      uploaded.push({
        url: result.url,
        publicId: result.publicId,
        isPrimary: isFirst,
      });
    }

    profile.photos.push(...uploaded);
    if (!profile.primaryPhoto && profile.photos.length > 0) {
      const primary = profile.photos.find((p) => p.isPrimary) || profile.photos[0];
      profile.primaryPhoto = primary.url;
      primary.isPrimary = true;
    }

    profile.completionPercentage = computeProfileCompletion(profile);
    await profile.save();

    if (profile.primaryPhoto) {
      await User.findByIdAndUpdate(req.user._id, { avatarUrl: profile.primaryPhoto });
    }

    return res.json({
      success: true,
      message: `${uploaded.length} photo(s) uploaded successfully.`,
      photos: profile.photos,
      primaryPhoto: profile.primaryPhoto,
    });
  } catch (err) {
    next(err);
  }
};

const deletePhoto = async (req, res, next) => {
  try {
    const profile = await MatrimonyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    const photo = profile.photos.id(req.params.photoId);
    if (!photo) {
      return res.status(404).json({ success: false, message: 'Photo not found.' });
    }

    await deleteCloudinaryImage(photo.publicId);
    const wasPrimary = photo.isPrimary;
    photo.deleteOne();

    if (wasPrimary) {
      if (profile.photos.length > 0) {
        profile.photos[0].isPrimary = true;
        profile.primaryPhoto = profile.photos[0].url;
      } else {
        profile.primaryPhoto = '';
      }
    }

    profile.completionPercentage = computeProfileCompletion(profile);
    await profile.save();
    await User.findByIdAndUpdate(req.user._id, { avatarUrl: profile.primaryPhoto });

    return res.json({
      success: true,
      message: 'Photo removed.',
      photos: profile.photos,
      primaryPhoto: profile.primaryPhoto,
    });
  } catch (err) {
    next(err);
  }
};

const setPrimaryPhoto = async (req, res, next) => {
  try {
    const { photoId } = req.body;
    const profile = await MatrimonyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    let found = null;
    profile.photos.forEach((p) => {
      if (String(p._id) === String(photoId)) {
        p.isPrimary = true;
        found = p;
      } else {
        p.isPrimary = false;
      }
    });

    if (!found) {
      return res.status(404).json({ success: false, message: 'Photo not found.' });
    }

    profile.primaryPhoto = found.url;
    await profile.save();
    await User.findByIdAndUpdate(req.user._id, { avatarUrl: found.url });

    return res.json({
      success: true,
      message: 'Primary profile photo updated.',
      photos: profile.photos,
      primaryPhoto: profile.primaryPhoto,
    });
  } catch (err) {
    next(err);
  }
};

const updatePrivacySettings = async (req, res, next) => {
  try {
    const profile = await MatrimonyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Create your profile first.' });
    }
    profile.privacySettings = {
      ...(profile.privacySettings?.toObject?.() || {}),
      ...req.body,
    };
    await profile.save();
    return res.json({
      success: true,
      message: 'Privacy settings updated.',
      privacySettings: profile.privacySettings,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrUpdateProfile,
  updateProfileById,
  getMyProfile,
  browseProfiles,
  getRecommendedMatches,
  getProfileById,
  uploadPhotos,
  deletePhoto,
  setPrimaryPhoto,
  updatePrivacySettings,
  sanitizeProfileForViewer,
};
