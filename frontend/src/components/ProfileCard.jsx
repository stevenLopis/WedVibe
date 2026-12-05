import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Crown,
  GraduationCap,
  Heart,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { FALLBACK_AVATAR, resolveImageUrl } from '../utils/constants';
import { useAuth } from '../hooks/useAuth';

export default function ProfileCard({
  profile,
  onSendInterest,
  onToggleShortlist,
  busy = false,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [localInterestStatus, setLocalInterestStatus] = useState(profile.interestStatus || null);
  const [localShortlisted, setLocalShortlisted] = useState(Boolean(profile.isShortlisted));
  const [localBusy, setLocalBusy] = useState(false);

  const targetUserId = profile.user?._id || profile.user;
  const plan = profile.user?.membershipPlan || 'free';
  const photo = resolveImageUrl(profile.primaryPhoto || profile.photos?.[0]?.url);
  const isDemo = Boolean(profile.isDemo || profile.isDemoProfile);

  const interestStatus = onSendInterest ? profile.interestStatus : localInterestStatus;
  const isShortlisted = onToggleShortlist ? Boolean(profile.isShortlisted) : localShortlisted;

  const handleInterest = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (onSendInterest) {
      onSendInterest(targetUserId, profile);
      return;
    }
    setLocalBusy(true);
    try {
      const { data } = await api.post(`/interests/${targetUserId}`);
      toast.success(data.message);
      setLocalInterestStatus({ id: data.interest?._id, status: 'pending', direction: 'sent' });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLocalBusy(false);
    }
  };

  const handleShortlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (onToggleShortlist) {
      onToggleShortlist(targetUserId, isShortlisted);
      return;
    }
    setLocalBusy(true);
    try {
      if (isShortlisted) {
        await api.delete(`/shortlist/${targetUserId}`);
        toast.success('Removed from shortlist.');
        setLocalShortlisted(false);
      } else {
        await api.post(`/shortlist/${targetUserId}`);
        toast.success('Added to shortlist.');
        setLocalShortlisted(true);
      }
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLocalBusy(false);
    }
  };

  return (
    <div className="card-elegant group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-blush">
        <img
          src={photo}
          alt={profile.fullName}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_AVATAR) {
              e.currentTarget.src = FALLBACK_AVATAR;
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/15 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {profile.verificationStatus === 'verified' && !isDemo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          )}
          {isDemo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-900/80 px-2.5 py-0.5 text-[11px] font-medium text-champagne-light backdrop-blur">
              Demo Profile
            </span>
          )}
          {(plan === 'gold' || plan === 'platinum') && (
            <span className="inline-flex items-center gap-1 rounded-full bg-champagne px-2.5 py-0.5 text-[11px] font-semibold uppercase text-white shadow">
              <Crown className="h-3 w-3" />
              {plan}
            </span>
          )}
        </div>

        {typeof profile.compatibilityScore === 'number' && (
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-burgundy shadow">
            <Sparkles className="h-3.5 w-3.5 text-champagne" />
            {profile.compatibilityScore}% Match
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-bold leading-snug truncate">
              {profile.fullName}
            </h3>
            <span className="shrink-0 text-xs font-medium text-blush-soft">
              {profile.basicInfo?.age ? `${profile.basicInfo.age} yrs` : ''}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-stone-200 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-champagne-light" />
            {profile.locationInfo?.city || 'Karnataka'}
            {profile.locationInfo?.state ? `, ${profile.locationInfo.state}` : ''}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-burgundy">
          {profile.basicInfo?.heightLabel && (
            <span className="rounded-full bg-blush px-2.5 py-0.5">
              {profile.basicInfo.heightLabel.split(' ')[0]}
            </span>
          )}
          <span className="rounded-full bg-blush px-2.5 py-0.5">
            {profile.religionInfo?.religion || 'Hindu'}
            {profile.religionInfo?.caste ? ` • ${profile.religionInfo.caste}` : ''}
          </span>
          {profile.religionInfo?.motherTongue && (
            <span className="rounded-full bg-ivory-warm px-2.5 py-0.5 text-charcoal-muted">
              {profile.religionInfo.motherTongue}
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1.5 text-xs text-charcoal-muted">
          <p className="flex items-center gap-2 truncate">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-burgundy" />
            <span className="truncate">
              {profile.careerInfo?.highestQualification || 'Graduate'}
              {profile.careerInfo?.educationField ? ` (${profile.careerInfo.educationField})` : ''}
            </span>
          </p>
          <p className="flex items-center gap-2 truncate">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-burgundy" />
            <span className="truncate">
              {profile.careerInfo?.occupation || 'Working Professional'}
              {profile.careerInfo?.companyName ? ` • ${profile.careerInfo.companyName}` : ''}
            </span>
          </p>
        </div>

        {profile.lifestyleInfo?.aboutMe && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-stone-500">
            {profile.lifestyleInfo.aboutMe}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center gap-2">
          <Link to={`/profiles/${profile._id}`} className="btn-secondary flex-1 py-2 text-xs">
            View Profile
          </Link>

          {profile.isMatched ? (
            <Link to="/messages" className="btn-gold flex-1 py-2 text-xs">
              <MessageCircle className="h-3.5 w-3.5" />
              Chat
            </Link>
          ) : interestStatus?.status === 'pending' ? (
            <span className="inline-flex flex-1 items-center justify-center rounded-xl bg-champagne-soft px-3 py-2 text-xs font-semibold text-amber-800">
              {interestStatus.direction === 'sent' ? 'Interest Sent' : 'Pending'}
            </span>
          ) : interestStatus?.status === 'rejected' ? (
            <span className="inline-flex flex-1 items-center justify-center rounded-xl bg-stone-100 px-3 py-2 text-xs font-medium text-stone-500">
              Declined
            </span>
          ) : (
            <button
              type="button"
              disabled={busy || localBusy}
              onClick={handleInterest}
              className="btn-primary flex-1 py-2 text-xs"
            >
              <Heart className="h-3.5 w-3.5" />
              Send Interest
            </button>
          )}

          <button
            type="button"
            disabled={busy || localBusy}
            onClick={handleShortlist}
            title={isShortlisted ? 'Remove from Shortlist' : 'Shortlist'}
            aria-label={isShortlisted ? 'Remove from Shortlist' : 'Shortlist'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
              isShortlisted
                ? 'border-burgundy bg-burgundy text-white'
                : 'border-blush-border bg-white text-burgundy hover:bg-blush'
            }`}
          >
            {isShortlisted ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
