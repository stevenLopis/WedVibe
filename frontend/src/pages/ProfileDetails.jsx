import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Ban,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Crown,
  Edit3,
  Flag,
  Heart,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { FALLBACK_AVATAR, resolveImageUrl } from '../utils/constants';
import ReportModal from '../components/ReportModal';

export default function ProfileDetails({ ownProfile = false }) {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [activePhoto, setActivePhoto] = useState('');
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const endpoint = ownProfile ? '/profiles/me' : `/profiles/${id}`;
      const { data } = await api.get(endpoint);
      setProfile(data.profile);
      setActivePhoto(
        resolveImageUrl(data.profile?.primaryPhoto || data.profile?.photos?.[0]?.url)
      );
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ownProfile]);

  const targetUserId = profile?.user?._id || profile?.user;
  const isOwner = ownProfile || (user && String(user._id) === String(targetUserId));

  const handleSendInterest = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post(`/interests/${targetUserId}`);
      toast.success(data.message);
      loadProfile();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleAcceptInterest = async () => {
    try {
      const { data } = await api.put(`/interests/${profile.interestStatus.id}/accept`);
      toast.success(data.message);
      loadProfile();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleToggleShortlist = async () => {
    if (!user) return navigate('/login');
    try {
      if (profile.isShortlisted) {
        await api.delete(`/shortlist/${targetUserId}`);
        toast.success('Removed from shortlist.');
      } else {
        await api.post(`/shortlist/${targetUserId}`);
        toast.success('Added to shortlist.');
      }
      loadProfile();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleBlock = async () => {
    if (!user) return navigate('/login');
    try {
      await api.post(`/safety/block/${targetUserId}`);
      toast.success('Member blocked.');
      navigate('/browse');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-sm text-charcoal-muted">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-charcoal">Profile Not Available</h2>
        <p className="mt-2 text-sm text-charcoal-muted">
          {ownProfile
            ? 'You have not created your matrimonial profile yet.'
            : 'This profile could not be loaded.'}
        </p>
        <Link to={ownProfile ? '/profile-setup' : '/browse'} className="btn-primary mt-5">
          {ownProfile ? 'Create Profile Now' : 'Browse Profiles'}
        </Link>
      </div>
    );
  }

  const photos = profile.photos?.length ? profile.photos : [{ url: activePhoto || FALLBACK_AVATAR }];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Overview Card */}
      <div className="card-elegant overflow-hidden p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Photo Gallery */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl bg-blush">
              {profile.photosHidden ? (
                <div className="flex h-96 flex-col items-center justify-center p-6 text-center text-charcoal-muted">
                  <Lock className="h-10 w-10 text-burgundy" />
                  <p className="mt-3 text-sm font-semibold">Photos are private</p>
                  <p className="mt-1 text-xs">Visible after connecting with this member.</p>
                </div>
              ) : (
                <img
                  src={activePhoto || FALLBACK_AVATAR}
                  alt={profile.fullName}
                  className="h-96 w-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
              )}
            </div>
            {!profile.photosHidden && photos.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {photos.map((p, idx) => (
                  <button
                    key={p._id || idx}
                    type="button"
                    onClick={() => setActivePhoto(resolveImageUrl(p.url))}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${
                      activePhoto === resolveImageUrl(p.url) ? 'border-burgundy' : 'border-transparent'
                    }`}
                  >
                    <img src={resolveImageUrl(p.url)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Summary & Action Buttons */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {profile.profileCode && (
                  <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold text-burgundy">
                    ID: {profile.profileCode}
                  </span>
                )}
                {profile.verificationStatus === 'verified' && !profile.isDemoProfile && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified Profile
                  </span>
                )}
                {profile.isDemoProfile && (
                  <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-charcoal">
                    Sample Demo Profile
                  </span>
                )}
                {(profile.user?.membershipPlan === 'gold' ||
                  profile.user?.membershipPlan === 'platinum') && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-champagne px-3 py-1 text-xs font-semibold uppercase text-white">
                    <Crown className="h-3.5 w-3.5" />
                    {profile.user.membershipPlan}
                  </span>
                )}
                {typeof profile.compatibilityScore === 'number' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-champagne-soft px-3 py-1 text-xs font-bold text-burgundy">
                    <Sparkles className="h-3.5 w-3.5 text-champagne" />
                    {profile.compatibilityScore}% Match
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-charcoal">
                {profile.fullName}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-charcoal-muted">
                <MapPin className="h-4 w-4 text-burgundy" />
                {profile.locationInfo?.city}, {profile.locationInfo?.state},{' '}
                {profile.locationInfo?.country}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 text-sm">
                <div className="rounded-xl bg-ivory-warm p-3">
                  <p className="text-xs text-charcoal-muted">Age / Height</p>
                  <p className="font-semibold text-charcoal">
                    {profile.basicInfo?.age} yrs • {profile.basicInfo?.heightLabel?.split(' ')[0]}
                  </p>
                </div>
                <div className="rounded-xl bg-ivory-warm p-3">
                  <p className="text-xs text-charcoal-muted">Religion & Caste</p>
                  <p className="font-semibold text-charcoal">
                    {profile.religionInfo?.religion} • {profile.religionInfo?.caste || '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-ivory-warm p-3">
                  <p className="text-xs text-charcoal-muted">Mother Tongue</p>
                  <p className="font-semibold text-charcoal">
                    {profile.religionInfo?.motherTongue || '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-ivory-warm p-3">
                  <p className="text-xs text-charcoal-muted">Education</p>
                  <p className="font-semibold text-charcoal">
                    {profile.careerInfo?.highestQualification || '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-ivory-warm p-3">
                  <p className="text-xs text-charcoal-muted">Profession</p>
                  <p className="font-semibold text-charcoal truncate">
                    {profile.careerInfo?.occupation || '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-ivory-warm p-3">
                  <p className="text-xs text-charcoal-muted">Marital Status</p>
                  <p className="font-semibold text-charcoal">
                    {profile.basicInfo?.maritalStatus}
                  </p>
                </div>
              </div>

              {profile.lifestyleInfo?.aboutMe && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-burgundy">
                    About Me
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
                    {profile.lifestyleInfo.aboutMe}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-stone-100 pt-5">
              {isOwner ? (
                <Link to="/edit-profile" className="btn-primary">
                  <Edit3 className="h-4 w-4" />
                  Edit My Profile
                </Link>
              ) : (
                <>
                  {profile.isMatched ? (
                    <Link
                      to={`/messages${profile.conversationId ? `?conversation=${profile.conversationId}` : ''}`}
                      className="btn-gold"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Open Private Chat
                    </Link>
                  ) : profile.interestStatus?.status === 'pending' &&
                    profile.interestStatus?.direction === 'received' ? (
                    <button type="button" onClick={handleAcceptInterest} className="btn-primary">
                      <Heart className="h-4 w-4" />
                      Accept Interest Request
                    </button>
                  ) : profile.interestStatus?.status === 'pending' ? (
                    <span className="inline-flex items-center rounded-xl bg-champagne-soft px-4 py-2.5 text-sm font-semibold text-amber-800">
                      Interest Sent (Pending)
                    </span>
                  ) : (
                    <button type="button" onClick={handleSendInterest} className="btn-primary">
                      <Heart className="h-4 w-4" />
                      Send Interest
                    </button>
                  )}

                  <button type="button" onClick={handleToggleShortlist} className="btn-secondary">
                    {profile.isShortlisted ? (
                      <>
                        <BookmarkCheck className="h-4 w-4" />
                        Shortlisted
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-4 w-4" />
                        Shortlist
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="btn-secondary text-xs"
                  >
                    <Flag className="h-4 w-4" />
                    Report
                  </button>

                  <button
                    type="button"
                    onClick={handleBlock}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Ban className="h-4 w-4" />
                    Block
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Sections */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-elegant p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-burgundy">
            <User className="h-5 w-5" />
            Basic & Religious Information
          </h2>
          <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
            <dt className="text-charcoal-muted">Profile Created By</dt>
            <dd className="font-medium">{profile.basicInfo?.profileCreatedBy}</dd>
            <dt className="text-charcoal-muted">Height / Weight</dt>
            <dd className="font-medium">
              {profile.basicInfo?.heightLabel} • {profile.basicInfo?.weightKg || '—'} kg
            </dd>
            <dt className="text-charcoal-muted">Blood Group</dt>
            <dd className="font-medium">{profile.basicInfo?.bloodGroup || '—'}</dd>
            <dt className="text-charcoal-muted">Religion</dt>
            <dd className="font-medium">{profile.religionInfo?.religion}</dd>
            <dt className="text-charcoal-muted">Caste / Community</dt>
            <dd className="font-medium">
              {profile.religionInfo?.caste || '—'} ({profile.religionInfo?.community || '—'})
            </dd>
            <dt className="text-charcoal-muted">Manglik Status</dt>
            <dd className="font-medium">{profile.religionInfo?.manglikStatus}</dd>
          </dl>
        </div>

        <div className="card-elegant p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-burgundy">
            <Briefcase className="h-5 w-5" />
            Education & Career
          </h2>
          <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
            <dt className="text-charcoal-muted">Qualification</dt>
            <dd className="font-medium">{profile.careerInfo?.highestQualification || '—'}</dd>
            <dt className="text-charcoal-muted">Field & College</dt>
            <dd className="font-medium">
              {profile.careerInfo?.educationField} • {profile.careerInfo?.collegeUniversity || '—'}
            </dd>
            <dt className="text-charcoal-muted">Occupation</dt>
            <dd className="font-medium">{profile.careerInfo?.occupation || '—'}</dd>
            <dt className="text-charcoal-muted">Employer</dt>
            <dd className="font-medium">{profile.careerInfo?.companyName || '—'}</dd>
            <dt className="text-charcoal-muted">Annual Income</dt>
            <dd className="font-medium">{profile.careerInfo?.annualIncomeLabel || '—'}</dd>
            <dt className="text-charcoal-muted">Working Location</dt>
            <dd className="font-medium">{profile.careerInfo?.workingLocation || '—'}</dd>
          </dl>
        </div>

        <div className="card-elegant p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-burgundy">
            <Users className="h-5 w-5" />
            Family Background
          </h2>
          {profile.familyInfo?.hiddenByOwner ? (
            <p className="text-sm text-charcoal-muted">
              Family details are restricted by the profile owner until you match.
            </p>
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
                <dt className="text-charcoal-muted">Father</dt>
                <dd className="font-medium">
                  {profile.familyInfo?.fatherName || '—'} ({profile.familyInfo?.fatherOccupation || '—'})
                </dd>
                <dt className="text-charcoal-muted">Mother</dt>
                <dd className="font-medium">
                  {profile.familyInfo?.motherName || '—'} ({profile.familyInfo?.motherOccupation || '—'})
                </dd>
                <dt className="text-charcoal-muted">Siblings</dt>
                <dd className="font-medium">
                  {profile.familyInfo?.brothersCount || 0} Brother(s),{' '}
                  {profile.familyInfo?.sistersCount || 0} Sister(s)
                </dd>
                <dt className="text-charcoal-muted">Family Type & Values</dt>
                <dd className="font-medium">
                  {profile.familyInfo?.familyType} • {profile.familyInfo?.familyValues}
                </dd>
                <dt className="text-charcoal-muted">Native Place</dt>
                <dd className="font-medium">{profile.familyInfo?.nativePlace || '—'}</dd>
              </dl>
              {profile.familyInfo?.familyDescription && (
                <p className="text-xs text-charcoal-muted pt-2 border-t border-stone-100">
                  {profile.familyInfo.familyDescription}
                </p>
              )}
            </>
          )}
        </div>

        <div className="card-elegant p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-burgundy">
            <Home className="h-5 w-5" />
            Lifestyle & Partner Preferences
          </h2>
          <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
            <dt className="text-charcoal-muted">Diet / Habits</dt>
            <dd className="font-medium">
              {profile.lifestyleInfo?.diet || '—'} • Smoking: {profile.lifestyleInfo?.smoking} •
              Drinking: {profile.lifestyleInfo?.drinking}
            </dd>
            <dt className="text-charcoal-muted">Languages</dt>
            <dd className="font-medium">
              {profile.lifestyleInfo?.languagesKnown?.join(', ') || '—'}
            </dd>
            <dt className="text-charcoal-muted">Preferred Age</dt>
            <dd className="font-medium">
              {profile.partnerPreferences?.ageMin} – {profile.partnerPreferences?.ageMax} yrs
            </dd>
            <dt className="text-charcoal-muted">Preferred Religion</dt>
            <dd className="font-medium">
              {profile.partnerPreferences?.religion?.join(', ') || 'Any'}
            </dd>
            <dt className="text-charcoal-muted">Preferred Cities</dt>
            <dd className="font-medium">
              {profile.partnerPreferences?.city?.join(', ') || 'Open'}
            </dd>
          </dl>
        </div>
      </div>

      {profile.user?.email && (
        <div className="card-elegant border-emerald-200 bg-emerald-50/50 p-5 text-sm">
          <p className="font-semibold text-emerald-900">Authorized Match Contact Details</p>
          <p className="mt-1 text-emerald-800">
            Email: {profile.user.email} {profile.user.mobile ? `• Mobile: ${profile.user.mobile}` : ''}
          </p>
        </div>
      )}

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        reportedUserId={targetUserId}
        reportedName={profile.fullName}
      />
    </div>
  );
}
