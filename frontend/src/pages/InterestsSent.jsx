import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { FALLBACK_AVATAR } from '../utils/constants';

export default function InterestsSent() {
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/interests/sent')
      .then(({ data }) => setInterests(data.interests || []))
      .catch((err) => toast.error(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-charcoal">Interests Sent</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Track the status of your outgoing interest requests.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-charcoal-muted">Loading...</div>
      ) : interests.length === 0 ? (
        <div className="card-elegant p-12 text-center">
          <Send className="mx-auto h-10 w-10 text-burgundy/40" />
          <p className="mt-3 text-sm text-charcoal-muted">
            You haven&apos;t sent any interest requests yet.
          </p>
          <Link to="/browse" className="btn-primary mt-4">
            Discover Profiles
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {interests.map((item) => {
            const profile = item.targetProfile;
            const photo = profile?.primaryPhoto || item.receiver?.avatarUrl || FALLBACK_AVATAR;
            return (
              <div key={item._id} className="card-elegant flex gap-4 p-4">
                <img
                  src={photo}
                  alt={item.receiver?.fullName}
                  className="h-24 w-20 shrink-0 rounded-xl object-cover"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-charcoal truncate">
                        {item.receiver?.fullName}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          item.status === 'accepted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-champagne-soft text-amber-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-charcoal-muted">
                      {profile?.basicInfo?.age ? `${profile.basicInfo.age} yrs • ` : ''}
                      {profile?.careerInfo?.occupation || 'Member'} •{' '}
                      {profile?.locationInfo?.city || 'Karnataka'}
                    </p>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <Link
                      to={`/profiles/${profile?._id || item.receiver?._id}`}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      View Profile
                    </Link>
                    {item.status === 'accepted' && (
                      <Link to="/messages" className="btn-gold py-1.5 px-3 text-xs">
                        <MessageCircle className="h-3.5 w-3.5" />
                        Open Chat
                      </Link>
                    )}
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
