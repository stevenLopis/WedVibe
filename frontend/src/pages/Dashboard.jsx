import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Bookmark,
  Crown,
  Edit3,
  Eye,
  Heart,
  HeartHandshake,
  Inbox,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import ProfileCard from '../components/ProfileCard';
import { FALLBACK_AVATAR } from '../utils/constants';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [summary, setSummary] = useState(null);
  const [bestMatches, setBestMatches] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sumRes, recRes] = await Promise.all([
        api.get('/matches/dashboard-summary'),
        api.get('/profiles/recommended'),
      ]);
      setSummary(sumRes.data);
      setBestMatches(recRes.data.bestMatches || recRes.data.highlyCompatible || []);
      setRecommended(recRes.data.recommendedForYou || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSendInterest = async (targetUserId) => {
    try {
      const { data } = await api.post(`/interests/${targetUserId}`);
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleToggleShortlist = async (targetUserId, isShortlisted) => {
    try {
      if (isShortlisted) {
        await api.delete(`/shortlist/${targetUserId}`);
        toast.success('Removed from shortlist.');
      } else {
        await api.post(`/shortlist/${targetUserId}`);
        toast.success('Added to shortlist.');
      }
      loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const stats = summary?.stats || {
    profileCompletion: profile?.completionPercentage || 0,
    profileViews: 0,
    interestsReceived: 0,
    interestsSent: 0,
    matchesCount: 0,
    shortlistCount: 0,
    unreadMessagesCount: 0,
  };

  const statTiles = [
    { label: 'Profile Views', value: stats.profileViews, icon: Eye, to: '/my-profile' },
    { label: 'Interests Received', value: stats.interestsReceived, icon: Inbox, to: '/interests-received' },
    { label: 'Interests Sent', value: stats.interestsSent, icon: Send, to: '/interests-sent' },
    { label: 'Mutual Matches', value: stats.matchesCount, icon: HeartHandshake, to: '/matches' },
    { label: 'Shortlisted', value: stats.shortlistCount, icon: Bookmark, to: '/shortlist' },
    { label: 'Unread Messages', value: stats.unreadMessagesCount, icon: MessageCircle, to: '/messages' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome & Completion Banner */}
      <div className="card-elegant flex flex-col justify-between gap-6 bg-gradient-to-r from-white via-white to-blush/60 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-burgundy">
            <Crown className="h-3.5 w-3.5 text-champagne" />
            <span className="capitalize">{user?.membershipPlan || 'free'} Plan</span>
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-charcoal">
            Welcome back, {user?.fullName?.split(' ')[0]}!
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Here is your matchmaking activity, Best Matches, and Recommended Profiles.
          </p>
        </div>

        <div className="w-full sm:w-72 rounded-2xl border border-blush-border bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-charcoal">Profile Completion</span>
            <span className="text-burgundy">{stats.profileCompletion}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-blush">
            <div
              className="h-full rounded-full bg-gradient-to-r from-burgundy to-champagne"
              style={{ width: `${stats.profileCompletion}%` }}
            />
          </div>
          <div className="mt-3 flex justify-between gap-2">
            <Link to="/edit-profile" className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline">
              <Edit3 className="h-3.5 w-3.5" />
              Complete / Edit Profile
            </Link>
            <Link to="/membership" className="text-xs font-semibold text-champagne hover:underline">
              Upgrade
            </Link>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {statTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.label}
              to={tile.to}
              className="card-elegant p-4 transition hover:-translate-y-0.5 hover:border-burgundy/40"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-burgundy">
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-charcoal">{tile.value}</p>
              <p className="text-xs font-medium text-charcoal-muted">{tile.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Best Matches */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-burgundy" />
            <h2 className="font-display text-2xl font-bold text-charcoal">Best Matches</h2>
          </div>
          <Link to="/recommended" className="text-sm font-semibold text-burgundy hover:underline">
            Explore All Matches
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : bestMatches.length === 0 ? (
          <div className="card-elegant p-8 text-center text-sm text-charcoal-muted">
            No matching profiles found yet. Try adjusting your partner preferences or{' '}
            <Link to="/browse" className="font-semibold text-burgundy underline">
              browsing all profiles
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestMatches.slice(0, 4).map((p) => (
              <ProfileCard
                key={p._id}
                profile={p}
                onSendInterest={handleSendInterest}
                onToggleShortlist={handleToggleShortlist}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recommended Profiles */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-champagne" />
            <h2 className="font-display text-2xl font-bold text-charcoal">
              Recommended Profiles
            </h2>
          </div>
          <Link to="/browse" className="text-sm font-semibold text-burgundy hover:underline">
            Browse All Profiles
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.slice(4, 8).length > 0
              ? recommended.slice(4, 8).map((p) => (
                  <ProfileCard
                    key={p._id}
                    profile={p}
                    onSendInterest={handleSendInterest}
                    onToggleShortlist={handleToggleShortlist}
                  />
                ))
              : recommended.slice(0, 4).map((p) => (
                  <ProfileCard
                    key={p._id}
                    profile={p}
                    onSendInterest={handleSendInterest}
                    onToggleShortlist={handleToggleShortlist}
                  />
                ))}
          </div>
        )}
      </div>

      {/* Recent Messages */}
      <div className="card-elegant p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-charcoal">Recent Conversations</h2>
          <Link to="/messages" className="text-xs font-semibold text-burgundy hover:underline">
            Open Messenger
          </Link>
        </div>

        {summary?.recentConversations?.length > 0 ? (
          <div className="mt-4 divide-y divide-stone-100">
            {summary.recentConversations.map((conv) => {
              const partner = conv.participants?.find((p) => p._id !== user?._id);
              return (
                <Link
                  key={conv._id}
                  to={`/messages?conversation=${conv._id}`}
                  className="flex items-center justify-between py-3 transition hover:bg-blush/30 px-2 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={partner?.avatarUrl || FALLBACK_AVATAR}
                      alt={partner?.fullName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">
                        {partner?.fullName || 'Matched Member'}
                      </p>
                      <p className="text-xs text-charcoal-muted line-clamp-1">
                        {conv.lastMessageText || 'Say hello to your new match!'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-stone-400">
                    {conv.lastMessageAt
                      ? new Date(conv.lastMessageAt).toLocaleDateString('en-IN')
                      : ''}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-ivory-warm p-5 text-center text-sm text-charcoal-muted">
            <Heart className="mx-auto h-6 w-6 text-burgundy/60" />
            <p className="mt-2">
              Private chat unlocks automatically once an interest request is accepted.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
