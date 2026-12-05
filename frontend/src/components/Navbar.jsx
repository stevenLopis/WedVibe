import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import Logo from './Logo';
import NotificationDropdown from './NotificationDropdown';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  const scrollOrGo = (sectionId) => {
    setMobileOpen(false);
    if (isHome) {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-blush-border/70 bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-6 text-sm font-medium text-charcoal lg:flex">
          <Link to="/" className="transition hover:text-burgundy">
            Home
          </Link>
          <Link to="/browse" className="transition hover:text-burgundy">
            Browse Profiles
          </Link>
          <button
            type="button"
            onClick={() => scrollOrGo('how-it-works')}
            className="transition hover:text-burgundy"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollOrGo('success-stories')}
            className="transition hover:text-burgundy"
          >
            Success Stories
          </button>
          <Link to="/membership" className="transition hover:text-burgundy">
            Membership Plans
          </Link>
          <Link to="/contact" className="transition hover:text-burgundy">
            Contact Us
          </Link>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <NotificationDropdown />
              <Link to="/dashboard" className="btn-secondary">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-charcoal-muted transition hover:bg-blush hover:text-burgundy"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Register Free
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {user && <NotificationDropdown />}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="rounded-xl border border-blush-border bg-white p-2 text-burgundy"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-blush-border bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1.5 text-charcoal">
              Home
            </Link>
            <Link to="/browse" onClick={() => setMobileOpen(false)} className="py-1.5 text-charcoal">
              Browse Profiles
            </Link>
            <button
              type="button"
              onClick={() => scrollOrGo('how-it-works')}
              className="py-1.5 text-left text-charcoal"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollOrGo('success-stories')}
              className="py-1.5 text-left text-charcoal"
            >
              Success Stories
            </button>
            <Link
              to="/membership"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-charcoal"
            >
              Membership Plans
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-charcoal"
            >
              Contact Us
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-blush-border pt-3">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Go to Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="btn-secondary w-full"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary w-full"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Register Free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
