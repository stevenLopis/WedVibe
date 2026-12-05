import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function Notifications() {
  const { setUnreadNotifications } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadNotifications((c) => Math.max(0, c - 1));
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-charcoal">Notifications</h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Stay updated on interest requests, mutual matches, profile views, and messages.
          </p>
        </div>
        <button type="button" onClick={markAllRead} className="btn-secondary text-xs">
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-charcoal-muted">Loading...</div>
      ) : notifications.length === 0 ? (
        <div className="card-elegant p-12 text-center">
          <Bell className="mx-auto h-10 w-10 text-burgundy/40" />
          <p className="mt-3 text-sm text-charcoal-muted">You are all caught up!</p>
        </div>
      ) : (
        <div className="card-elegant divide-y divide-stone-100">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`flex items-start justify-between gap-4 p-4 transition ${
                !n.isRead ? 'bg-blush/35' : 'bg-white'
              }`}
            >
              <Link
                to={n.link || '/notifications'}
                onClick={() => !n.isRead && markRead(n._id)}
                className="flex-1"
              >
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-burgundy" />}
                  <p className="text-sm font-semibold text-charcoal">{n.title}</p>
                </div>
                <p className="mt-1 text-xs text-charcoal-muted">{n.message}</p>
                <p className="mt-1.5 text-[11px] text-stone-400">
                  {new Date(n.createdAt).toLocaleString('en-IN')}
                </p>
              </Link>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(n._id)}
                  className="text-xs font-semibold text-burgundy hover:underline"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
