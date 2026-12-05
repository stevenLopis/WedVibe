import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Crown,
  Flag,
  Heart,
  HeartHandshake,
  MessageSquare,
  UserCheck,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-charcoal-muted">Loading admin metrics...</div>;
  }

  const s = data?.stats || {};
  const cards = [
    { label: 'Total Users', value: s.totalUsers || 0, icon: Users },
    { label: 'Male Profiles', value: s.maleProfiles || 0, icon: Users },
    { label: 'Female Profiles', value: s.femaleProfiles || 0, icon: Users },
    { label: 'Active Users', value: s.activeUsers || 0, icon: UserCheck },
    { label: 'Pending Verification', value: s.pendingVerification || 0, icon: Clock },
    { label: 'Total Matches', value: s.totalMatches || 0, icon: HeartHandshake },
    { label: 'Interest Requests', value: s.totalInterests || 0, icon: Heart },
    { label: 'Total Messages', value: s.totalMessages || 0, icon: MessageSquare },
    { label: 'Premium Members', value: s.premiumMembers || 0, icon: Crown },
    { label: 'Open Reports', value: s.openReports || 0, icon: Flag },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-charcoal">Admin Overview</h1>
          <p className="text-sm text-charcoal-muted">
            Live platform statistics from MongoDB Atlas.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/users" className="btn-primary text-xs">
            Manage Users & Stories
          </Link>
          <Link to="/admin/reports" className="btn-secondary text-xs">
            Review Reports ({s.openReports || 0})
          </Link>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-burgundy">
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-charcoal">{c.value}</p>
              <p className="text-xs font-medium text-charcoal-muted">{c.label}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-charcoal">Recent Member Registrations</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Plan</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {(data?.recentUsers || []).map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 pr-4 font-semibold text-charcoal">
                    {u.fullName}{' '}
                    {u.isDemoAccount && (
                      <span className="ml-1 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-500">
                        Demo
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 text-charcoal-muted">{u.email}</td>
                  <td className="py-2.5 pr-4 capitalize">{u.membershipPlan}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        u.isSuspended
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="py-2.5 text-xs text-stone-500">
                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
