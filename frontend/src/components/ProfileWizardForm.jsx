import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Save,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  COMMUNITIES,
  COMMUNITIES_BY_RELIGION,
  DIET_OPTIONS,
  HEIGHT_OPTIONS,
  INDIAN_STATES,
  KARNATAKA_CITIES,
  MARITAL_STATUSES,
  MOTHER_TONGUES,
  QUALIFICATIONS,
  RELIGIONS,
} from '../utils/constants';

const STEPS = [
  'Basic Info',
  'Religion & Community',
  'Education & Career',
  'Family Details',
  'Lifestyle',
  'Location',
  'Partner Preferences',
  'Profile Photos',
];

const splitCsv = (str) =>
  String(str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const joinCsv = (arr) => (Array.isArray(arr) ? arr.join(', ') : '');

export default function ProfileWizardForm({ mode = 'setup' }) {
  const { user, refreshAuth } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [photos, setPhotos] = useState([]);
  const [primaryPhoto, setPrimaryPhoto] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    basicInfo: {
      profileCreatedBy: 'Self',
      gender: 'Female',
      dateOfBirth: '',
      heightCm: 165,
      weightKg: 58,
      maritalStatus: 'Never Married',
      physicalStatus: 'Normal',
      bloodGroup: 'O+',
    },
    religionInfo: {
      religion: 'Hindu',
      caste: '',
      subCaste: '',
      motherTongue: 'Kannada',
      community: '',
      manglikStatus: 'No',
    },
    careerInfo: {
      highestQualification: 'B.E. / B.Tech',
      collegeUniversity: '',
      educationField: '',
      occupation: '',
      companyName: '',
      annualIncomeLakhs: 12,
      annualIncomeLabel: '₹12 Lakhs / year',
      workingLocation: 'Bengaluru',
      employmentType: 'Private Sector',
    },
    familyInfo: {
      fatherName: '',
      fatherOccupation: '',
      motherName: '',
      motherOccupation: '',
      brothersCount: 0,
      sistersCount: 0,
      marriedSiblings: 0,
      familyType: 'Nuclear',
      familyValues: 'Moderate',
      familyStatus: 'Upper Middle Class',
      nativePlace: 'Bengaluru',
      familyDescription: '',
    },
    lifestyleInfo: {
      diet: 'Vegetarian',
      smoking: 'No',
      drinking: 'No',
      hobbiesText: 'Reading, Classical Music, Travel',
      interestsText: 'Cooking, Photography, Trekking',
      languagesText: 'Kannada, English, Hindi',
      aboutMe: '',
    },
    locationInfo: {
      country: 'India',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      currentLocation: 'Bengaluru, Karnataka',
      nativePlace: 'Bengaluru',
    },
    partnerPreferences: {
      ageMin: 22,
      ageMax: 32,
      heightMinCm: 155,
      heightMaxCm: 185,
      maritalStatusText: 'Never Married',
      religionText: 'Hindu',
      casteText: '',
      motherTongueText: 'Kannada',
      educationText: 'B.E. / B.Tech, MBA',
      occupationText: '',
      minIncomeLakhs: 8,
      countryText: 'India',
      stateText: 'Karnataka',
      cityText: 'Bengaluru, Mysuru',
      dietText: 'Vegetarian',
      lifestyleNotes: '',
      familyNotes: '',
    },
  });

  useEffect(() => {
    let mounted = true;
    api
      .get('/profiles/me')
      .then(({ data }) => {
        if (!mounted) return;
        const p = data.profile;
        if (p) {
          setPhotos(p.photos || []);
          setPrimaryPhoto(p.primaryPhoto || '');
          setForm((prev) => ({
            fullName: p.fullName || user?.fullName || '',
            basicInfo: {
              ...prev.basicInfo,
              ...(p.basicInfo || {}),
              dateOfBirth: p.basicInfo?.dateOfBirth
                ? new Date(p.basicInfo.dateOfBirth).toISOString().slice(0, 10)
                : '',
            },
            religionInfo: { ...prev.religionInfo, ...(p.religionInfo || {}) },
            careerInfo: { ...prev.careerInfo, ...(p.careerInfo || {}) },
            familyInfo: { ...prev.familyInfo, ...(p.familyInfo || {}) },
            lifestyleInfo: {
              ...prev.lifestyleInfo,
              ...(p.lifestyleInfo || {}),
              hobbiesText: joinCsv(p.lifestyleInfo?.hobbies) || prev.lifestyleInfo.hobbiesText,
              interestsText: joinCsv(p.lifestyleInfo?.interests) || prev.lifestyleInfo.interestsText,
              languagesText:
                joinCsv(p.lifestyleInfo?.languagesKnown) || prev.lifestyleInfo.languagesText,
            },
            locationInfo: { ...prev.locationInfo, ...(p.locationInfo || {}) },
            partnerPreferences: {
              ...prev.partnerPreferences,
              ...(p.partnerPreferences || {}),
              maritalStatusText: joinCsv(p.partnerPreferences?.maritalStatus) || 'Never Married',
              religionText: joinCsv(p.partnerPreferences?.religion) || 'Hindu',
              casteText: joinCsv(p.partnerPreferences?.caste),
              motherTongueText: joinCsv(p.partnerPreferences?.motherTongue) || 'Kannada',
              educationText: joinCsv(p.partnerPreferences?.education),
              occupationText: joinCsv(p.partnerPreferences?.occupation),
              countryText: joinCsv(p.partnerPreferences?.country) || 'India',
              stateText: joinCsv(p.partnerPreferences?.state) || 'Karnataka',
              cityText: joinCsv(p.partnerPreferences?.city),
              dietText: joinCsv(p.partnerPreferences?.diet),
            },
          }));
        } else if (user) {
          setForm((prev) => ({
            ...prev,
            fullName: user.fullName || '',
            basicInfo: {
              ...prev.basicInfo,
              profileCreatedBy: user.accountType || 'Self',
              gender: user.gender || 'Female',
              dateOfBirth: user.dateOfBirth
                ? new Date(user.dateOfBirth).toISOString().slice(0, 10)
                : '1998-05-15',
            },
            religionInfo: {
              ...prev.religionInfo,
              religion: user.religion || prev.religionInfo.religion,
              community: user.community || prev.religionInfo.community,
              caste: user.community || prev.religionInfo.caste,
            },
          }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [user]);

  const computedAge = useMemo(() => {
    if (!form.basicInfo.dateOfBirth) return '';
    const dob = new Date(form.basicInfo.dateOfBirth);
    if (Number.isNaN(dob.getTime())) return '';
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age;
  }, [form.basicInfo.dateOfBirth]);

  const updateSection = (section, key, val) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: val,
      },
    }));
  };

  const buildPayload = (markCompleted = false) => ({
    fullName: form.fullName,
    basicInfo: {
      ...form.basicInfo,
      heightCm: Number(form.basicInfo.heightCm),
      weightKg: Number(form.basicInfo.weightKg),
    },
    religionInfo: form.religionInfo,
    careerInfo: {
      ...form.careerInfo,
      annualIncomeLakhs: Number(form.careerInfo.annualIncomeLakhs || 0),
      annualIncomeLabel: `₹${form.careerInfo.annualIncomeLakhs || 0} Lakhs / year`,
    },
    familyInfo: {
      ...form.familyInfo,
      brothersCount: Number(form.familyInfo.brothersCount || 0),
      sistersCount: Number(form.familyInfo.sistersCount || 0),
      marriedSiblings: Number(form.familyInfo.marriedSiblings || 0),
    },
    lifestyleInfo: {
      diet: form.lifestyleInfo.diet,
      smoking: form.lifestyleInfo.smoking,
      drinking: form.lifestyleInfo.drinking,
      hobbies: splitCsv(form.lifestyleInfo.hobbiesText),
      interests: splitCsv(form.lifestyleInfo.interestsText),
      languagesKnown: splitCsv(form.lifestyleInfo.languagesText),
      aboutMe: form.lifestyleInfo.aboutMe,
    },
    locationInfo: form.locationInfo,
    partnerPreferences: {
      ageMin: Number(form.partnerPreferences.ageMin),
      ageMax: Number(form.partnerPreferences.ageMax),
      heightMinCm: Number(form.partnerPreferences.heightMinCm),
      heightMaxCm: Number(form.partnerPreferences.heightMaxCm),
      maritalStatus: splitCsv(form.partnerPreferences.maritalStatusText),
      religion: splitCsv(form.partnerPreferences.religionText),
      caste: splitCsv(form.partnerPreferences.casteText),
      motherTongue: splitCsv(form.partnerPreferences.motherTongueText),
      education: splitCsv(form.partnerPreferences.educationText),
      occupation: splitCsv(form.partnerPreferences.occupationText),
      minIncomeLakhs: Number(form.partnerPreferences.minIncomeLakhs || 0),
      country: splitCsv(form.partnerPreferences.countryText),
      state: splitCsv(form.partnerPreferences.stateText),
      city: splitCsv(form.partnerPreferences.cityText),
      diet: splitCsv(form.partnerPreferences.dietText),
      lifestyleNotes: form.partnerPreferences.lifestyleNotes,
      familyNotes: form.partnerPreferences.familyNotes,
    },
    completedSteps: Array.from({ length: step }, (_, i) => i + 1),
    markCompleted,
  });

  const saveProgress = async ({ advance = false, finish = false } = {}) => {
    setSaving(true);
    try {
      const { data } = await api.post('/profiles', buildPayload(finish));
      toast.success(finish ? 'Profile saved and published!' : 'Progress saved.');
      await refreshAuth();
      if (finish) {
        navigate('/dashboard');
      } else if (advance && step < 8) {
        setStep((s) => s + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return data;
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const fd = new FormData();
    files.forEach((f) => fd.append('photos', f));

    setUploading(true);
    try {
      const { data } = await api.post('/profiles/photos', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPhotos(data.photos || []);
      setPrimaryPhoto(data.primaryPhoto || '');
      toast.success(data.message || 'Photos uploaded!');
      await refreshAuth();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async (photoId) => {
    try {
      const { data } = await api.delete(`/profiles/photos/${photoId}`);
      setPhotos(data.photos || []);
      setPrimaryPhoto(data.primaryPhoto || '');
      toast.success('Photo deleted.');
      await refreshAuth();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleSetPrimary = async (photoId) => {
    try {
      const { data } = await api.put('/profiles/photos/primary', { photoId });
      setPhotos(data.photos || []);
      setPrimaryPhoto(data.primaryPhoto || '');
      toast.success('Primary photo updated.');
      await refreshAuth();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl py-16 text-center text-sm text-charcoal-muted">
        Loading your matrimonial profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal">
            {mode === 'setup' ? 'Complete Your Matrimonial Profile' : 'Edit Matrimonial Profile'}
          </h1>
          <p className="text-sm text-charcoal-muted">
            Step {step} of 8 — {STEPS[step - 1]}
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => saveProgress({ advance: false, finish: false })}
          className="btn-secondary text-xs"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Progress'}
        </button>
      </div>

      {/* Progress Stepper */}
      <div className="mb-6 card-elegant p-4">
        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-blush">
          <div
            className="h-full rounded-full bg-gradient-to-r from-burgundy to-champagne transition-all duration-300"
            style={{ width: `${(step / 8) * 100}%` }}
          />
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const passed = num < step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(num)}
                className={`flex flex-col items-center rounded-xl p-2 text-center transition ${
                  active
                    ? 'bg-burgundy text-white'
                    : passed
                      ? 'bg-blush text-burgundy'
                      : 'bg-stone-50 text-stone-500 hover:bg-blush/50'
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold">
                  {passed ? <Check className="h-3.5 w-3.5" /> : num}
                </span>
                <span className="mt-1 hidden text-[10px] font-semibold leading-tight sm:block">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="card-elegant p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-burgundy">Step 1: Basic Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Name</label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Profile Created By</label>
                <select
                  value={form.basicInfo.profileCreatedBy}
                  onChange={(e) => updateSection('basicInfo', 'profileCreatedBy', e.target.value)}
                  className="input-field"
                >
                  {['Self', 'Parent', 'Sibling', 'Relative', 'Friend'].map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Gender</label>
                <select
                  value={form.basicInfo.gender}
                  onChange={(e) => updateSection('basicInfo', 'gender', e.target.value)}
                  className="input-field"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Date of Birth</label>
                  <input
                    type="date"
                    value={form.basicInfo.dateOfBirth}
                    onChange={(e) => updateSection('basicInfo', 'dateOfBirth', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Age</label>
                  <input
                    type="text"
                    readOnly
                    value={computedAge ? `${computedAge} yrs` : '—'}
                    className="input-field bg-stone-50"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Height</label>
                <select
                  value={form.basicInfo.heightCm}
                  onChange={(e) => updateSection('basicInfo', 'heightCm', Number(e.target.value))}
                  className="input-field"
                >
                  {HEIGHT_OPTIONS.map((h) => (
                    <option key={h.value} value={h.value}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Weight (kg)</label>
                <input
                  type="number"
                  min={35}
                  max={180}
                  value={form.basicInfo.weightKg}
                  onChange={(e) => updateSection('basicInfo', 'weightKg', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Marital Status</label>
                <select
                  value={form.basicInfo.maritalStatus}
                  onChange={(e) => updateSection('basicInfo', 'maritalStatus', e.target.value)}
                  className="input-field"
                >
                  {MARITAL_STATUSES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Physical Status</label>
                <select
                  value={form.basicInfo.physicalStatus}
                  onChange={(e) => updateSection('basicInfo', 'physicalStatus', e.target.value)}
                  className="input-field"
                >
                  <option value="Normal">Normal</option>
                  <option value="Physically Challenged">Physically Challenged</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Blood Group</label>
                <select
                  value={form.basicInfo.bloodGroup}
                  onChange={(e) => updateSection('basicInfo', 'bloodGroup', e.target.value)}
                  className="input-field"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-burgundy">
              Step 2: Religion & Community
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Religion</label>
                <select
                  value={form.religionInfo.religion}
                  onChange={(e) => updateSection('religionInfo', 'religion', e.target.value)}
                  className="input-field"
                >
                  {RELIGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Mother Tongue</label>
                <select
                  value={form.religionInfo.motherTongue}
                  onChange={(e) => updateSection('religionInfo', 'motherTongue', e.target.value)}
                  className="input-field"
                >
                  {MOTHER_TONGUES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Caste</label>
                <input
                  type="text"
                  value={form.religionInfo.caste}
                  onChange={(e) => updateSection('religionInfo', 'caste', e.target.value)}
                  placeholder="e.g. Lingayat, Havyaka Brahmin, Vokkaliga"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Sub-Caste</label>
                <input
                  type="text"
                  value={form.religionInfo.subCaste}
                  onChange={(e) => updateSection('religionInfo', 'subCaste', e.target.value)}
                  placeholder="Optional sub-caste"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Community</label>
                <select
                  value={
                    (COMMUNITIES_BY_RELIGION[form.religionInfo.religion] || COMMUNITIES).includes(
                      form.religionInfo.community
                    )
                      ? form.religionInfo.community
                      : form.religionInfo.community
                        ? 'Other'
                        : ''
                  }
                  onChange={(e) => updateSection('religionInfo', 'community', e.target.value)}
                  className="input-field"
                >
                  <option value="">Select Community</option>
                  {(COMMUNITIES_BY_RELIGION[form.religionInfo.religion] || COMMUNITIES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Manglik Status</label>
                <select
                  value={form.religionInfo.manglikStatus}
                  onChange={(e) => updateSection('religionInfo', 'manglikStatus', e.target.value)}
                  className="input-field"
                >
                  {['No', 'Yes', 'Anshik', 'Not Applicable', 'Does Not Matter'].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-burgundy">
              Step 3: Education & Career
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Highest Qualification</label>
                <select
                  value={form.careerInfo.highestQualification}
                  onChange={(e) =>
                    updateSection('careerInfo', 'highestQualification', e.target.value)
                  }
                  className="input-field"
                >
                  {QUALIFICATIONS.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Education Field</label>
                <input
                  type="text"
                  value={form.careerInfo.educationField}
                  onChange={(e) => updateSection('careerInfo', 'educationField', e.target.value)}
                  placeholder="e.g. Computer Science, Medicine"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">College / University</label>
                <input
                  type="text"
                  value={form.careerInfo.collegeUniversity}
                  onChange={(e) => updateSection('careerInfo', 'collegeUniversity', e.target.value)}
                  placeholder="e.g. RV College of Engineering"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Employment Type</label>
                <select
                  value={form.careerInfo.employmentType}
                  onChange={(e) => updateSection('careerInfo', 'employmentType', e.target.value)}
                  className="input-field"
                >
                  {[
                    'Private Sector',
                    'Government / PSU',
                    'Business / Self-Employed',
                    'Doctor / Healthcare',
                    'Defense / Civil Services',
                    'Academic / Research',
                    'Not Working',
                  ].map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Occupation / Role</label>
                <input
                  type="text"
                  value={form.careerInfo.occupation}
                  onChange={(e) => updateSection('careerInfo', 'occupation', e.target.value)}
                  placeholder="e.g. Senior Software Engineer"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Company Name</label>
                <input
                  type="text"
                  value={form.careerInfo.companyName}
                  onChange={(e) => updateSection('careerInfo', 'companyName', e.target.value)}
                  placeholder="e.g. Infosys, Manipal Hospital"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Annual Income (Lakhs INR)
                </label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={form.careerInfo.annualIncomeLakhs}
                  onChange={(e) => updateSection('careerInfo', 'annualIncomeLakhs', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Working Location</label>
                <input
                  type="text"
                  value={form.careerInfo.workingLocation}
                  onChange={(e) => updateSection('careerInfo', 'workingLocation', e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="input-field"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-burgundy">Step 4: Family Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Father&apos;s Name</label>
                <input
                  type="text"
                  value={form.familyInfo.fatherName}
                  onChange={(e) => updateSection('familyInfo', 'fatherName', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Father&apos;s Occupation</label>
                <input
                  type="text"
                  value={form.familyInfo.fatherOccupation}
                  onChange={(e) => updateSection('familyInfo', 'fatherOccupation', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Mother&apos;s Name</label>
                <input
                  type="text"
                  value={form.familyInfo.motherName}
                  onChange={(e) => updateSection('familyInfo', 'motherName', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Mother&apos;s Occupation</label>
                <input
                  type="text"
                  value={form.familyInfo.motherOccupation}
                  onChange={(e) => updateSection('familyInfo', 'motherOccupation', e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Brothers</label>
                  <input
                    type="number"
                    min={0}
                    value={form.familyInfo.brothersCount}
                    onChange={(e) => updateSection('familyInfo', 'brothersCount', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Sisters</label>
                  <input
                    type="number"
                    min={0}
                    value={form.familyInfo.sistersCount}
                    onChange={(e) => updateSection('familyInfo', 'sistersCount', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Married Siblings</label>
                  <input
                    type="number"
                    min={0}
                    value={form.familyInfo.marriedSiblings}
                    onChange={(e) => updateSection('familyInfo', 'marriedSiblings', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Family Type</label>
                <select
                  value={form.familyInfo.familyType}
                  onChange={(e) => updateSection('familyInfo', 'familyType', e.target.value)}
                  className="input-field"
                >
                  <option value="Nuclear">Nuclear</option>
                  <option value="Joint">Joint</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Family Values</label>
                <select
                  value={form.familyInfo.familyValues}
                  onChange={(e) => updateSection('familyInfo', 'familyValues', e.target.value)}
                  className="input-field"
                >
                  <option value="Traditional">Traditional</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Liberal">Liberal</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Family Status</label>
                <select
                  value={form.familyInfo.familyStatus}
                  onChange={(e) => updateSection('familyInfo', 'familyStatus', e.target.value)}
                  className="input-field"
                >
                  <option value="Middle Class">Middle Class</option>
                  <option value="Upper Middle Class">Upper Middle Class</option>
                  <option value="Rich / Affluent">Rich / Affluent</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Native Place</label>
                <input
                  type="text"
                  value={form.familyInfo.nativePlace}
                  onChange={(e) => updateSection('familyInfo', 'nativePlace', e.target.value)}
                  placeholder="e.g. Sirsi, Dharwad"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Family Description</label>
                <textarea
                  rows={3}
                  value={form.familyInfo.familyDescription}
                  onChange={(e) => updateSection('familyInfo', 'familyDescription', e.target.value)}
                  placeholder="Describe your family values and background..."
                  className="input-field"
                />
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-burgundy">Step 5: Lifestyle</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Diet</label>
                <select
                  value={form.lifestyleInfo.diet}
                  onChange={(e) => updateSection('lifestyleInfo', 'diet', e.target.value)}
                  className="input-field"
                >
                  {DIET_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Smoking Habits</label>
                <select
                  value={form.lifestyleInfo.smoking}
                  onChange={(e) => updateSection('lifestyleInfo', 'smoking', e.target.value)}
                  className="input-field"
                >
                  <option value="No">No</option>
                  <option value="Occasionally">Occasionally</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Drinking Habits</label>
                <select
                  value={form.lifestyleInfo.drinking}
                  onChange={(e) => updateSection('lifestyleInfo', 'drinking', e.target.value)}
                  className="input-field"
                >
                  <option value="No">No</option>
                  <option value="Socially">Socially</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Hobbies (comma separated)</label>
                <input
                  type="text"
                  value={form.lifestyleInfo.hobbiesText}
                  onChange={(e) => updateSection('lifestyleInfo', 'hobbiesText', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Interests (comma separated)
                </label>
                <input
                  type="text"
                  value={form.lifestyleInfo.interestsText}
                  onChange={(e) => updateSection('lifestyleInfo', 'interestsText', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Languages Known (comma separated)
              </label>
              <input
                type="text"
                value={form.lifestyleInfo.languagesText}
                onChange={(e) => updateSection('lifestyleInfo', 'languagesText', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">About Me</label>
              <textarea
                rows={4}
                value={form.lifestyleInfo.aboutMe}
                onChange={(e) => updateSection('lifestyleInfo', 'aboutMe', e.target.value)}
                placeholder="Write a warm introduction about yourself, your values, and aspirations..."
                className="input-field"
              />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-burgundy">Step 6: Location</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Country</label>
                <input
                  type="text"
                  value={form.locationInfo.country}
                  onChange={(e) => updateSection('locationInfo', 'country', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">State</label>
                <select
                  value={form.locationInfo.state}
                  onChange={(e) => updateSection('locationInfo', 'state', e.target.value)}
                  className="input-field"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">City (Karnataka & India)</label>
                <select
                  value={form.locationInfo.city}
                  onChange={(e) => updateSection('locationInfo', 'city', e.target.value)}
                  className="input-field"
                >
                  {KARNATAKA_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="Mumbai">Mumbai</option>
                  <option value="Pune">Pune</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Chennai">Chennai</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">District</label>
                <input
                  type="text"
                  value={form.locationInfo.district}
                  onChange={(e) => updateSection('locationInfo', 'district', e.target.value)}
                  placeholder="e.g. Uttara Kannada, Dharwad"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Current Location</label>
                <input
                  type="text"
                  value={form.locationInfo.currentLocation}
                  onChange={(e) => updateSection('locationInfo', 'currentLocation', e.target.value)}
                  placeholder="e.g. Indiranagar, Bengaluru"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Native Place</label>
                <input
                  type="text"
                  value={form.locationInfo.nativePlace}
                  onChange={(e) => updateSection('locationInfo', 'nativePlace', e.target.value)}
                  placeholder="e.g. Sirsi, Mysuru, Hubballi"
                  className="input-field"
                />
              </div>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-burgundy">
              Step 7: Partner Preferences
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Preferred Min Age</label>
                  <input
                    type="number"
                    min={18}
                    max={70}
                    value={form.partnerPreferences.ageMin}
                    onChange={(e) => updateSection('partnerPreferences', 'ageMin', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Preferred Max Age</label>
                  <input
                    type="number"
                    min={18}
                    max={75}
                    value={form.partnerPreferences.ageMax}
                    onChange={(e) => updateSection('partnerPreferences', 'ageMax', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Min Height (cm)</label>
                  <input
                    type="number"
                    value={form.partnerPreferences.heightMinCm}
                    onChange={(e) =>
                      updateSection('partnerPreferences', 'heightMinCm', e.target.value)
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Max Height (cm)</label>
                  <input
                    type="number"
                    value={form.partnerPreferences.heightMaxCm}
                    onChange={(e) =>
                      updateSection('partnerPreferences', 'heightMaxCm', e.target.value)
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Preferred Marital Status
                </label>
                <input
                  type="text"
                  value={form.partnerPreferences.maritalStatusText}
                  onChange={(e) =>
                    updateSection('partnerPreferences', 'maritalStatusText', e.target.value)
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Preferred Religion(s)</label>
                <input
                  type="text"
                  value={form.partnerPreferences.religionText}
                  onChange={(e) =>
                    updateSection('partnerPreferences', 'religionText', e.target.value)
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Preferred Caste(s)</label>
                <input
                  type="text"
                  value={form.partnerPreferences.casteText}
                  onChange={(e) => updateSection('partnerPreferences', 'casteText', e.target.value)}
                  placeholder="Optional, comma separated"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Preferred Mother Tongue</label>
                <input
                  type="text"
                  value={form.partnerPreferences.motherTongueText}
                  onChange={(e) =>
                    updateSection('partnerPreferences', 'motherTongueText', e.target.value)
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Preferred Education</label>
                <input
                  type="text"
                  value={form.partnerPreferences.educationText}
                  onChange={(e) =>
                    updateSection('partnerPreferences', 'educationText', e.target.value)
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Minimum Income (Lakhs INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.partnerPreferences.minIncomeLakhs}
                  onChange={(e) =>
                    updateSection('partnerPreferences', 'minIncomeLakhs', e.target.value)
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Preferred State(s)</label>
                <input
                  type="text"
                  value={form.partnerPreferences.stateText}
                  onChange={(e) => updateSection('partnerPreferences', 'stateText', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Preferred Cities</label>
                <input
                  type="text"
                  value={form.partnerPreferences.cityText}
                  onChange={(e) => updateSection('partnerPreferences', 'cityText', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Diet Preference</label>
                <input
                  type="text"
                  value={form.partnerPreferences.dietText}
                  onChange={(e) => updateSection('partnerPreferences', 'dietText', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Family Preferences</label>
                <input
                  type="text"
                  value={form.partnerPreferences.familyNotes}
                  onChange={(e) =>
                    updateSection('partnerPreferences', 'familyNotes', e.target.value)
                  }
                  placeholder="e.g. Moderate, supportive family"
                  className="input-field"
                />
              </div>
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-burgundy">
                Step 8: Profile Photos
              </h2>
              <p className="mt-1 text-sm text-charcoal-muted">
                Upload clear photographs and choose your primary profile picture.
              </p>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blush-border bg-blush/30 p-8 text-center transition hover:bg-blush/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-burgundy shadow-sm">
                {uploading ? <Camera className="h-6 w-6 animate-pulse" /> : <Upload className="h-6 w-6" />}
              </div>
              <p className="mt-3 text-sm font-semibold text-charcoal">
                {uploading ? 'Uploading photos...' : 'Click to upload profile photos (JPG, PNG, WEBP)'}
              </p>
              <p className="mt-1 text-xs text-charcoal-muted">Up to 6 photos, 5MB max each</p>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {photos.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-3">
                {photos.map((photo) => {
                  const isPrimary = photo.isPrimary || photo.url === primaryPhoto;
                  return (
                    <div
                      key={photo._id}
                      className={`overflow-hidden rounded-2xl border bg-white ${
                        isPrimary ? 'border-burgundy ring-2 ring-burgundy/20' : 'border-stone-200'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt="Profile preview"
                        className="h-48 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 p-2.5">
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(photo._id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            isPrimary
                              ? 'bg-burgundy text-white'
                              : 'bg-blush text-burgundy hover:bg-blush-soft'
                          }`}
                        >
                          <Star className="h-3 w-3" />
                          {isPrimary ? 'Primary' : 'Set Primary'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo._id)}
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete photo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step Footer Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-6">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="btn-secondary"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          {step < 8 ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveProgress({ advance: true, finish: false })}
              className="btn-primary"
            >
              {saving ? 'Saving...' : 'Save & Continue'}
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveProgress({ advance: false, finish: true })}
              className="btn-primary px-7"
            >
              <Check className="h-4 w-4" />
              {saving ? 'Completing...' : 'Complete & Go to Dashboard'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
