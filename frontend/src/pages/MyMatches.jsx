import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { FALLBACK_AVATAR } from '../utils/constants';

export default function MyMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/matches')
      .then(({ data }) => setMatches(data.matches || []))
      .catch((err) => toast.error(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-charcoal">My Mutual Matches</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Members with mutually accepted interest requests. Private chat is unlocked for every match.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-charcoal-muted">Loading matches...</div>
      ) : matches.length === 0 ? (
        <div className="card-elegant p-12 text-center">
          <HeartHandshake className="mx-auto h-10 w-10 text-burgundy/40" />
          <p className="mt-3 text-sm text-charcoal-muted">
            No mutual matches yet. Send interests or accept incoming requests to match!
          </p>
          <Link to="/browse" className="btn-primary mt-4">
            Browse Profiles
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => {
            const photo = m.partnerProfile?.primaryPhoto || m.partner?.avatarUrl || FALLBACK_AVATAR;
            return (
              <div key={m._id} className="card-elegant overflow-hidden">
                <img
                  src={photo}
                  alt={m.partner?.fullName}
                  className="h-56 w-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
                <div className="p-4">
                  <h3 className="font-display text-xl font-bold text-charcoal">
                    {m.partner?.fullName}
                  </h3>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    {m.partnerProfile?.basicInfo?.age
                      ? `${m.partnerProfile.basicInfo.age} yrs • `
                      : ''}
                    {m.partnerProfile?.careerInfo?.occupation || 'Member'} •{' '}
                    {m.partnerProfile?.locationInfo?.city || 'Karnataka'}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Link
                      to={`/profiles/${m.partnerProfile?._id || m.partner?._id}`}
                      className="btn-secondary flex-1 py-2 text-xs"
                    >
                      View Profile
                    </Link>
                    <Link
                      to={`/messages?conversation=${m.conversationId}`}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat Now
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
