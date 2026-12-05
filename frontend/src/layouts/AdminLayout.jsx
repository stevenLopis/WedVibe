import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Flag, LayoutDashboard, LogOut, ShieldAlert, Users } from 'lucide-react';
import Logo from '../components/Logo';

export default function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('wedvibe_admin_token');
    navigate('/admin/login');
  };

  const links = [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User & Content Management', icon: Users },
    { to: '/admin/reports', label: 'Safety Reports', icon: Flag },
  ];

  return (
    <div className="flex min-h-screen bg-stone-100">
      <aside className="hidden w-64 shrink-0 border-r border-stone-200 bg-charcoal text-stone-200 md:flex md:flex-col">
        <div className="border-b border-stone-800 px-5 py-4">
          <Logo to="/admin/dashboard" light />
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-burgundy/40 px-2 py-0.5 text-[11px] font-semibold text-champagne-light">
            <ShieldAlert className="h-3.5 w-3.5" />
            Admin Control Center
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-burgundy text-white'
                      : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-stone-800 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-300 hover:bg-stone-800"
          >
            <LogOut className="h-4 w-4" />
            Admin Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-3.5 md:hidden">
          <span className="font-display text-lg font-bold text-burgundy">WedVibe Admin</span>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <NavLink to="/admin/dashboard">Stats</NavLink>
            <NavLink to="/admin/users">Users</NavLink>
            <NavLink to="/admin/reports">Reports</NavLink>
            <button type="button" onClick={handleLogout} className="text-rose-700">
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
