import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Inbox, MessageCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { FALLBACK_AVATAR } from '../utils/constants';

export default function InterestsReceived() {
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInterests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/interests/received');
      setInterests(data.interests || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterests();
  }, []);

  const handleAction = async (interestId, action) => {
    try {
      const { data } = await api.put(`/interests/${interestId}/${action}`);
      toast.success(data.message);
      loadInterests();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-charcoal">Interests Received</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Review profiles of members interested in connecting with you.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-charcoal-muted">Loading requests...</div>
      ) : interests.length === 0 ? (
        <div className="card-elegant p-12 text-center">
          <Inbox className="mx-auto h-10 w-10 text-burgundy/40" />
          <p className="mt-3 text-sm text-charcoal-muted">No interest requests received yet.</p>
          <Link to="/browse" className="btn-primary mt-4">
            Browse Profiles
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {interests.map((item) => {
            const profile = item.targetProfile;
            const photo = profile?.primaryPhoto || item.sender?.avatarUrl || FALLBACK_AVATAR;
            return (
              <div key={item._id} className="card-elegant flex gap-4 p-4">
                <img
                  src={photo}
                  alt={item.sender?.fullName}
                  className="h-28 w-24 shrink-0 rounded-xl object-cover"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-charcoal truncate">
                        {item.sender?.fullName}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          item.status === 'accepted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'rejected'
                              ? 'bg-stone-100 text-stone-600'
                              : 'bg-champagne-soft text-amber-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-charcoal-muted">
                      {profile?.basicInfo?.age ? `${profile.basicInfo.age} yrs • ` : ''}
                      {profile?.careerInfo?.highestQualification || 'Graduate'}
                      {profile?.careerInfo?.occupation ? ` • ${profile.careerInfo.occupation}` : ''}
                    </p>
                    <p className="text-xs text-stone-500">
                      {profile?.locationInfo?.city || 'Karnataka'}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={`/profiles/${profile?._id || item.sender?._id}`}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      View Profile
                    </Link>

                    {item.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAction(item._id, 'accept')}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(item._id, 'reject')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}

                    {item.status === 'accepted' && (
                      <Link to="/messages" className="btn-gold py-1.5 px-3 text-xs">
                        <MessageCircle className="h-3.5 w-3.5" />
                        Chat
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
