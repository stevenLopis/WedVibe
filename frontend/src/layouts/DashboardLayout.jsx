import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Crown,
  Edit3,
  HeartHandshake,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Send,
  Settings,
  User,
  X,
} from 'lucide-react';
import Logo from '../components/Logo';
import NotificationDropdown from '../components/NotificationDropdown';
import { useAuth } from '../hooks/useAuth';
import { FALLBACK_AVATAR } from '../utils/constants';

const SIDEBAR_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/browse', label: 'Browse Matches', icon: Search },
  { to: '/my-profile', label: 'My Profile', icon: User },
  { to: '/edit-profile', label: 'Edit Profile', icon: Edit3 },
  { to: '/interests-received', label: 'Interests Received', icon: Inbox },
  { to: '/interests-sent', label: 'Interests Sent', icon: Send },
  { to: '/matches', label: 'My Matches', icon: HeartHandshake },
  { to: '/shortlist', label: 'Shortlisted Profiles', icon: Bookmark },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/membership', label: 'Membership', icon: Crown },
  { to: '/settings', label: 'Account Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, profile, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const avatar = profile?.primaryPhoto || user?.avatarUrl || FALLBACK_AVATAR;

  const NavContent = () => (
    <div className="flex h-full flex-col">
      <div className="border-b border-blush-border/70 px-5 py-4">
        <Logo />
      </div>

      <div className="border-b border-blush-border/60 px-5 py-4">
        <div className="flex items-center gap-3">
          <img
            src={avatar}
            alt={user?.fullName}
            className="h-11 w-11 rounded-full object-cover ring-2 ring-champagne/50"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_AVATAR;
            }}
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-charcoal">{user?.fullName}</p>
            <p className="text-xs capitalize text-burgundy font-medium">
              {user?.membershipPlan || 'free'} Member
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {SIDEBAR_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-burgundy text-white shadow-sm'
                    : 'text-charcoal-muted hover:bg-blush hover:text-burgundy'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-blush-border/70 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory-warm">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-blush-border bg-white lg:block">
        <div className="sticky top-0 h-screen">
          <NavContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-charcoal/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-white shadow-elegant">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1 text-charcoal-muted hover:bg-blush"
            >
              <X className="h-5 w-5" />
            </button>
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-blush-border/70 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-blush-border p-2 text-burgundy lg:hidden"
              aria-label="Open Navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-lg font-bold text-burgundy lg:hidden">WedVibe</span>
          </div>

          <div className="flex items-center gap-3">
            <NavLink to="/recommended" className="hidden sm:inline-flex btn-secondary py-2 text-xs">
              Recommended Matches
            </NavLink>
            <NotificationDropdown />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
