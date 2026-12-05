import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Heart, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { FALLBACK_AVATAR } from '../utils/constants';

export default function Shortlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadShortlist = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/shortlist');
      setItems(data.shortlist || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShortlist();
  }, []);

  const handleRemove = async (targetUserId) => {
    try {
      await api.delete(`/shortlist/${targetUserId}`);
      toast.success('Removed from shortlist.');
      loadShortlist();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleSendInterest = async (targetUserId) => {
    try {
      const { data } = await api.post(`/interests/${targetUserId}`);
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-charcoal">Shortlisted Profiles</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Keep track of your favourite prospects for easy comparison.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-charcoal-muted">Loading shortlist...</div>
      ) : items.length === 0 ? (
        <div className="card-elegant p-12 text-center">
          <Bookmark className="mx-auto h-10 w-10 text-burgundy/40" />
          <p className="mt-3 text-sm text-charcoal-muted">Your shortlist is empty.</p>
          <Link to="/browse" className="btn-primary mt-4">
            Browse Profiles
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const p = item.targetProfile;
            const photo = p?.primaryPhoto || p?.photos?.[0]?.url || FALLBACK_AVATAR;
            return (
              <div key={item._id} className="card-elegant overflow-hidden">
                <img
                  src={photo}
                  alt={p?.fullName}
                  className="h-56 w-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
                <div className="p-4">
                  <h3 className="font-display text-xl font-bold text-charcoal">{p?.fullName}</h3>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    {p?.basicInfo?.age} yrs • {p?.careerInfo?.occupation} • {p?.locationInfo?.city}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Link
                      to={`/profiles/${p?._id}`}
                      className="btn-secondary flex-1 py-2 text-xs"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleSendInterest(item.targetUser)}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      Interest
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.targetUser)}
                      className="rounded-xl border border-rose-200 px-3 py-2 text-rose-600 hover:bg-rose-50"
                      title="Remove from shortlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
