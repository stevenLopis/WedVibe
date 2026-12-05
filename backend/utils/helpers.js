const crypto = require('crypto');

const makePairKey = (userIdA, userIdB) => {
  const [first, second] = [String(userIdA), String(userIdB)].sort();
  return `${first}_${second}`;
};

const calculateAge = (dob) => {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

const cmToFeetInches = (cm) => {
  if (!cm) return '';
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}" (${cm} cm)`;
};

const computeProfileCompletion = (profile) => {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.basicInfo?.gender),
    Boolean(profile.basicInfo?.dateOfBirth),
    Boolean(profile.basicInfo?.heightCm),
    Boolean(profile.basicInfo?.maritalStatus),
    Boolean(profile.religionInfo?.religion),
    Boolean(profile.religionInfo?.motherTongue),
    Boolean(profile.religionInfo?.community || profile.religionInfo?.caste),
    Boolean(profile.careerInfo?.highestQualification),
    Boolean(profile.careerInfo?.occupation),
    Boolean(profile.careerInfo?.annualIncomeLakhs >= 0 && profile.careerInfo?.annualIncomeLabel),
    Boolean(profile.familyInfo?.familyType),
    Boolean(profile.familyInfo?.fatherOccupation || profile.familyInfo?.motherOccupation),
    Boolean(profile.lifestyleInfo?.diet),
    Boolean(profile.lifestyleInfo?.aboutMe && profile.lifestyleInfo.aboutMe.length >= 20),
    Boolean(profile.locationInfo?.state),
    Boolean(profile.locationInfo?.city),
    Boolean(profile.partnerPreferences?.ageMin && profile.partnerPreferences?.ageMax),
    Boolean((profile.photos && profile.photos.length > 0) || profile.primaryPhoto),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
};

const computeCompatibility = (myProfile, candidateProfile, fallbackUser = null) => {
  if (!candidateProfile) return { score: 50, reasons: [] };

  const prefs = myProfile?.partnerPreferences || {};
  let points = 0;
  let maxPoints = 0;
  const reasons = [];

  // 1. Age match (20 pts)
  maxPoints += 20;
  const age = candidateProfile.basicInfo?.age;
  const myAge = myProfile?.basicInfo?.age || calculateAge(fallbackUser?.dateOfBirth);
  const ageMin = prefs.ageMin || (myAge ? Math.max(18, myAge - 5) : null);
  const ageMax = prefs.ageMax || (myAge ? myAge + 5 : null);
  if (age && ageMin && ageMax) {
    if (age >= ageMin && age <= ageMax) {
      points += 20;
      reasons.push('Within preferred age range');
    } else if (Math.abs(age - ageMin) <= 2 || Math.abs(age - ageMax) <= 2) {
      points += 10;
    }
  } else {
    points += 12;
  }

  // 2. Height match (10 pts)
  maxPoints += 10;
  const height = candidateProfile.basicInfo?.heightCm;
  if (height && prefs.heightMinCm && prefs.heightMaxCm) {
    if (height >= prefs.heightMinCm && height <= prefs.heightMaxCm) {
      points += 10;
      reasons.push('Matches height preference');
    } else {
      points += 4;
    }
  } else {
    points += 6;
  }

  // 3. Religion match (20 pts)
  maxPoints += 20;
  const candReligion = candidateProfile.religionInfo?.religion;
  if (prefs.religion?.length > 0 && candReligion) {
    if (prefs.religion.includes(candReligion) || prefs.religion.includes('Any')) {
      points += 20;
      reasons.push(`Shares ${candReligion} faith`);
    }
  } else if (myProfile?.religionInfo?.religion && candReligion === myProfile.religionInfo.religion) {
    points += 20;
    reasons.push(`Shares ${candReligion} faith`);
  } else {
    points += 10;
  }

  // 4. Community / Caste match (10 pts)
  maxPoints += 10;
  const candCaste = candidateProfile.religionInfo?.caste || candidateProfile.religionInfo?.community;
  if (prefs.caste?.length > 0 && candCaste) {
    if (prefs.caste.some((c) => candCaste.toLowerCase().includes(c.toLowerCase()))) {
      points += 10;
      reasons.push(`${candCaste} community`);
    }
  } else if (myProfile?.religionInfo?.community && candCaste === myProfile.religionInfo.community) {
    points += 10;
    reasons.push(`${candCaste} community`);
  } else {
    points += 5;
  }

  // 5. Education match (10 pts)
  maxPoints += 10;
  const candQual = candidateProfile.careerInfo?.highestQualification;
  if (prefs.education?.length > 0 && candQual) {
    if (prefs.education.some((e) => candQual.toLowerCase().includes(e.toLowerCase()))) {
      points += 10;
      reasons.push(`${candQual} qualification`);
    } else {
      points += 5;
    }
  } else {
    points += 6;
  }

  // 6. Mother tongue match (10 pts)
  maxPoints += 10;
  const candTongue = candidateProfile.religionInfo?.motherTongue;
  if (prefs.motherTongue?.length > 0 && candTongue) {
    if (prefs.motherTongue.includes(candTongue) || prefs.motherTongue.includes('Any')) {
      points += 10;
      reasons.push(`Speaks ${candTongue}`);
    }
  } else if (myProfile?.religionInfo?.motherTongue && candTongue === myProfile.religionInfo.motherTongue) {
    points += 10;
    reasons.push(`Speaks ${candTongue}`);
  } else {
    points += 5;
  }

  // 7. Location (State/City) match (10 pts)
  maxPoints += 10;
  const candCity = candidateProfile.locationInfo?.city;
  const candState = candidateProfile.locationInfo?.state;
  if (prefs.city?.length > 0 && candCity && prefs.city.includes(candCity)) {
    points += 10;
    reasons.push(`Based in ${candCity}`);
  } else if (prefs.state?.length > 0 && candState && prefs.state.includes(candState)) {
    points += 8;
    reasons.push(`Located in ${candState}`);
  } else if (myProfile?.locationInfo?.state && candState === myProfile.locationInfo.state) {
    points += 7;
  } else {
    points += 4;
  }

  // 8. Diet & Income match (10 pts)
  maxPoints += 10;
  const candDiet = candidateProfile.lifestyleInfo?.diet;
  const candIncome = candidateProfile.careerInfo?.annualIncomeLakhs || 0;
  let subPts = 0;
  if (prefs.diet?.length > 0 && candDiet && (prefs.diet.includes(candDiet) || prefs.diet.includes('Any'))) {
    subPts += 5;
  } else if (myProfile?.lifestyleInfo?.diet && candDiet === myProfile.lifestyleInfo.diet) {
    subPts += 5;
  } else {
    subPts += 3;
  }
  if (!prefs.minIncomeLakhs || candIncome >= prefs.minIncomeLakhs) {
    subPts += 5;
  } else {
    subPts += 2;
  }
  points += subPts;

  const score = Math.min(99, Math.max(45, Math.round((points / maxPoints) * 100)));
  return { score, reasons: reasons.slice(0, 3) };
};

const generateProfileCode = () => {
  const num = crypto.randomInt(100000, 999999);
  return `WV${num}`;
};

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  makePairKey,
  calculateAge,
  cmToFeetInches,
  computeProfileCompletion,
  computeCompatibility,
  generateProfileCode,
  hashToken,
};
