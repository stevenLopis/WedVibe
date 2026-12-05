import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { getApiError } from '../services/api';
import { COMMUNITIES_BY_RELIGION, RELIGIONS } from '../utils/constants';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    gender: 'Female',
    dateOfBirth: '',
    religion: 'Hindu',
    community: 'Lingayat',
    customCommunity: '',
    accountType: 'Self',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const availableCommunities = COMMUNITIES_BY_RELIGION[form.religion] || ['Other'];

  const handleReligionChange = (religion) => {
    const nextCommunities = COMMUNITIES_BY_RELIGION[religion] || ['Other'];
    setForm((prev) => ({
      ...prev,
      religion,
      community: nextCommunities[0],
      customCommunity: '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const resolvedCommunity =
        form.community === 'Other' && form.customCommunity.trim()
          ? form.customCommunity.trim()
          : form.community;
      const data = await register({
        ...form,
        community: resolvedCommunity,
      });
      toast.success('Registration successful! Complete your matrimonial profile.');
      navigate(data.redirectTo || '/profile-setup');
    } catch (err) {
      const msg = getApiError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-blush/35 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl card-elegant p-6 sm:p-10">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-burgundy">
            <UserPlus className="h-3.5 w-3.5" />
            Free Matrimonial Registration
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-charcoal">
            Create Your WedVibe Account
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-muted">
            Join trusted families and professionals across Karnataka & India.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">Account Type</label>
              <select
                value={form.accountType}
                onChange={(e) => setForm({ ...form, accountType: e.target.value })}
                className="input-field"
              >
                {['Self', 'Parent', 'Sibling', 'Relative', 'Friend'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="input-field"
              >
                <option value="Female">Female (Bride)</option>
                <option value="Male">Male (Groom)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Ananya Kulkarni"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">Mobile Number</label>
              <input
                type="tel"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="+91 98765 43210"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">Religion</label>
              <select
                value={form.religion}
                onChange={(e) => handleReligionChange(e.target.value)}
                className="input-field"
              >
                {RELIGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">
                Caste / Community
              </label>
              <select
                value={form.community}
                onChange={(e) => setForm({ ...form, community: e.target.value })}
                className="input-field"
              >
                {availableCommunities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.community === 'Other' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">
                Specify Community (Optional)
              </label>
              <input
                type="text"
                value={form.customCommunity}
                onChange={(e) => setForm({ ...form, customCommunity: e.target.value })}
                placeholder="Enter your community or leave as Other"
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Date of Birth</label>
            <input
              type="date"
              required
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-2.5 text-stone-400"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal">
                Confirm Password
              </label>
              <input
                type={showPwd ? 'text' : 'password'}
                required
                minLength={6}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-base">
            {submitting ? 'Creating Account...' : 'Create Free Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-burgundy hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
