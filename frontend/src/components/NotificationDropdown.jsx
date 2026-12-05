import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function NotificationDropdown() {
  const { unreadNotifications, setUnreadNotifications } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setItems(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      // handled silently in dropdown
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadNotifications();
  };

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadNotifications((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-blush-border bg-white text-charcoal transition hover:bg-blush"
      >
        <Bell className="h-5 w-5 text-burgundy" />
        {unreadNotifications > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-burgundy px-1 text-[11px] font-bold text-white">
            {unreadNotifications > 99 ? '99+' : unreadNotifications}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-blush-border bg-white shadow-elegant">
          <div className="flex items-center justify-between border-b border-blush-border/70 px-4 py-3">
            <h3 className="font-display text-base font-semibold text-charcoal">Notifications</h3>
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
            {loading ? (
              <p className="p-4 text-center text-sm text-charcoal-muted">Loading...</p>
            ) : items.length === 0 ? (
              <p className="p-6 text-center text-sm text-charcoal-muted">No notifications yet.</p>
            ) : (
              items.slice(0, 10).map((n) => (
                <Link
                  key={n._id}
                  to={n.link || '/notifications'}
                  onClick={() => {
                    if (!n.isRead) markRead(n._id);
                    setOpen(false);
                  }}
                  className={`block px-4 py-3 transition hover:bg-blush/40 ${
                    !n.isRead ? 'bg-blush/30' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-charcoal">{n.title}</p>
                    {!n.isRead && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-burgundy" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-charcoal-muted">{n.message}</p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {new Date(n.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </Link>
              ))
            )}
          </div>
          <div className="border-t border-blush-border/70 px-4 py-2.5 text-center">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-burgundy hover:underline"
            >
              View All Notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
