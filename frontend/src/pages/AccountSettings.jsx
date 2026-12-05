import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Shield, Trash2, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function AccountSettings() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'all',
    photoVisibility: 'all',
    showIncome: true,
    showFamilyDetails: true,
    showContactToMatches: false,
  });
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/profiles/me'), api.get('/safety/blocked')])
      .then(([profRes, blockRes]) => {
        if (profRes.data.profile?.privacySettings) {
          setPrivacy((prev) => ({ ...prev, ...profRes.data.profile.privacySettings }));
        }
        setBlockedUsers(blockRes.data.blockedUsers || []);
      })
      .catch(() => {});
  }, []);

  const handleSavePrivacy = async (e) => {
    e.preventDefault();
    setSavingPrivacy(true);
    try {
      const { data } = await api.put('/profiles/privacy', privacy);
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error('New passwords do not match.');
    }
    try {
      const { data } = await api.put('/auth/change-password', passwords);
      toast.success(data.message);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleUnblock = async (userId) => {
    try {
      await api.delete(`/safety/block/${userId}`);
      setBlockedUsers((prev) => prev.filter((b) => b.blocked?._id !== userId));
      toast.success('Member unblocked.');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your WedVibe account?')) {
      return;
    }
    try {
      await api.delete('/auth/account');
      await logout();
      toast.success('Account permanently deleted.');
      navigate('/');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-charcoal">Account & Privacy Settings</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Control profile visibility, photo privacy, security, and blocked members.
        </p>
      </div>

      {/* Privacy Controls */}
      <form onSubmit={handleSavePrivacy} className="card-elegant p-6 space-y-4">
        <div className="flex items-center gap-2 text-burgundy">
          <Shield className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold">Profile & Photo Privacy</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Profile Visibility</label>
            <select
              value={privacy.profileVisibility}
              onChange={(e) => setPrivacy({ ...privacy, profileVisibility: e.target.value })}
              className="input-field"
            >
              <option value="all">Visible to All Visitors</option>
              <option value="registered">Registered Members Only</option>
              <option value="matches">Matches Only</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Photo Visibility</label>
            <select
              value={privacy.photoVisibility}
              onChange={(e) => setPrivacy({ ...privacy, photoVisibility: e.target.value })}
              className="input-field"
            >
              <option value="all">Visible to All</option>
              <option value="registered">Registered Members Only</option>
              <option value="accepted">Accepted Matches Only</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 text-sm">
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={privacy.showIncome}
              onChange={(e) => setPrivacy({ ...privacy, showIncome: e.target.checked })}
              className="h-4 w-4 accent-burgundy"
            />
            <span>Show annual income on my profile</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={privacy.showFamilyDetails}
              onChange={(e) => setPrivacy({ ...privacy, showFamilyDetails: e.target.checked })}
              className="h-4 w-4 accent-burgundy"
            />
            <span>Show detailed family information</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={privacy.showContactToMatches}
              onChange={(e) => setPrivacy({ ...privacy, showContactToMatches: e.target.checked })}
              className="h-4 w-4 accent-burgundy"
            />
            <span>Share email & mobile number with mutually accepted matches</span>
          </label>
        </div>

        <button type="submit" disabled={savingPrivacy} className="btn-primary">
          {savingPrivacy ? 'Saving...' : 'Save Privacy Settings'}
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="card-elegant p-6 space-y-4">
        <div className="flex items-center gap-2 text-burgundy">
          <Lock className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold">Change Password</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="password"
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Confirm New Password"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            className="input-field"
          />
        </div>
        <button type="submit" className="btn-secondary">
          Update Password
        </button>
      </form>

      {/* Blocked Users */}
      <div className="card-elegant p-6 space-y-3">
        <div className="flex items-center gap-2 text-burgundy">
          <UserX className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold">Blocked Members</h2>
        </div>
        {blockedUsers.length === 0 ? (
          <p className="text-sm text-charcoal-muted">You have not blocked any members.</p>
        ) : (
          <div className="divide-y divide-stone-100">
            {blockedUsers.map((b) => (
              <div key={b._id} className="flex items-center justify-between py-2.5">
                <span className="text-sm font-medium text-charcoal">
                  {b.blocked?.fullName || 'Blocked Member'}
                </span>
                <button
                  type="button"
                  onClick={() => handleUnblock(b.blocked?._id)}
                  className="text-xs font-semibold text-burgundy hover:underline"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6">
        <h2 className="font-display text-lg font-bold text-rose-800">Delete Account</h2>
        <p className="mt-1 text-xs text-rose-700">
          Permanently remove your account, matrimonial profile, interests, and shortlist data.
        </p>
        <button
          type="button"
          onClick={handleDeleteAccount}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
        >
          <Trash2 className="h-4 w-4" />
          Permanently Delete Account
        </button>
      </div>
    </div>
  );
}
