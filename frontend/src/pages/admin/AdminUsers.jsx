import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck, Search, Sparkles, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../../services/api';

export default function AdminUsers() {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [stories, setStories] = useState([]);
  const [newStory, setNewStory] = useState({
    coupleNames: '',
    location: '',
    marriedDate: '',
    quote: '',
    imageUrl:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
  });
  const [options, setOptions] = useState({
    religionsText: '',
    communitiesText: '',
    motherTonguesText: '',
  });
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { search, limit: 50 } });
      setUsers(data.users || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  const loadStoriesAndOptions = async () => {
    try {
      const [sRes, oRes] = await Promise.all([api.get('/admin/stories'), api.get('/admin/options')]);
      setStories(sRes.data.stories || []);
      const opt = oRes.data.options || {};
      setOptions({
        religionsText: (opt.religions || []).join(', '),
        communitiesText: (opt.communities || []).join(', '),
        motherTonguesText: (opt.motherTongues || []).join(', '),
      });
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (tab !== 'users') loadStoriesAndOptions();
  }, [tab]);

  const toggleSuspend = async (user) => {
    try {
      await api.put(`/admin/users/${user._id}`, {
        isSuspended: !user.isSuspended,
        suspensionReason: !user.isSuspended ? 'Suspended by administrator' : '',
      });
      toast.success(user.isSuspended ? 'User reactivated.' : 'User suspended.');
      loadUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const changePlan = async (userId, membershipPlan) => {
    try {
      await api.put(`/admin/users/${userId}`, { membershipPlan });
      toast.success(`Updated membership to ${membershipPlan}.`);
      loadUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const verifyProfile = async (profileId, currentStatus) => {
    const nextStatus = currentStatus === 'verified' ? 'pending' : 'verified';
    try {
      await api.put(`/admin/profiles/${profileId}/verify`, { verificationStatus: nextStatus });
      toast.success(`Profile verification set to ${nextStatus}.`);
      loadUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const toggleFeatured = async (profileId, isFeatured) => {
    try {
      await api.put(`/admin/profiles/${profileId}/verify`, { isFeatured: !isFeatured });
      toast.success(!isFeatured ? 'Featured on homepage.' : 'Removed from homepage featured.');
      loadUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Delete this user and profile permanently?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted.');
      loadUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleAddStory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/stories', newStory);
      toast.success('Success story published!');
      setNewStory({ ...newStory, coupleNames: '', location: '', marriedDate: '', quote: '' });
      loadStoriesAndOptions();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDeleteStory = async (id) => {
    try {
      await api.delete(`/admin/stories/${id}`);
      toast.success('Story removed.');
      loadStoriesAndOptions();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleSaveOptions = async (e) => {
    e.preventDefault();
    const split = (s) =>
      s
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
    try {
      await api.put('/admin/options', {
        religions: split(options.religionsText),
        communities: split(options.communitiesText),
        motherTongues: split(options.motherTonguesText),
      });
      toast.success('Religion & community options saved.');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-charcoal">
          User, Profile & Content Management
        </h1>
        <div className="flex gap-2">
          {[
            ['users', 'Users & Verification'],
            ['stories', 'Success Stories'],
            ['options', 'Religions & Communities'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === key ? 'bg-burgundy text-white' : 'bg-white text-charcoal border border-stone-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'users' && (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="input-field pl-9"
            />
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-charcoal-muted">Loading members...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="py-2.5 pr-3">Member</th>
                    <th className="py-2.5 pr-3">Profile / City</th>
                    <th className="py-2.5 pr-3">Membership</th>
                    <th className="py-2.5 pr-3">Verification / Featured</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-charcoal">{u.fullName}</p>
                        <p className="text-xs text-stone-500">{u.email}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs text-charcoal-muted">
                        {u.profile ? (
                          <>
                            <span>{u.profile.profileCode}</span> •{' '}
                            <span>{u.profile.locationInfo?.city || 'Karnataka'}</span>
                          </>
                        ) : (
                          'Incomplete'
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <select
                          value={u.membershipPlan}
                          onChange={(e) => changePlan(u._id, e.target.value)}
                          className="rounded-lg border border-stone-200 px-2 py-1 text-xs"
                        >
                          <option value="free">Free</option>
                          <option value="gold">Gold</option>
                          <option value="platinum">Platinum</option>
                        </select>
                      </td>
                      <td className="py-3 pr-3 space-x-1.5">
                        {u.profile && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                verifyProfile(u.profile._id, u.profile.verificationStatus)
                              }
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                                u.profile.verificationStatus === 'verified'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-100 text-stone-600'
                              }`}
                            >
                              <BadgeCheck className="h-3.5 w-3.5" />
                              {u.profile.verificationStatus}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFeatured(u.profile._id, u.profile.isFeatured)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                                u.profile.isFeatured
                                  ? 'bg-champagne text-white'
                                  : 'bg-stone-100 text-stone-600'
                              }`}
                            >
                              <Sparkles className="h-3 w-3" />
                              {u.profile.isFeatured ? 'Featured' : 'Feature'}
                            </button>
                          </>
                        )}
                      </td>
                      <td className="py-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSuspend(u)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            u.isSuspended
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteUser(u._id)}
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete User"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'stories' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleAddStory} className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-charcoal">Add Success Story</h2>
            <input
              type="text"
              required
              placeholder="Couple Names (e.g. Rohan & Ananya)"
              value={newStory.coupleNames}
              onChange={(e) => setNewStory({ ...newStory, coupleNames: e.target.value })}
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Location (e.g. Bengaluru)"
                value={newStory.location}
                onChange={(e) => setNewStory({ ...newStory, location: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                placeholder="Married Date"
                value={newStory.marriedDate}
                onChange={(e) => setNewStory({ ...newStory, marriedDate: e.target.value })}
                className="input-field"
              />
            </div>
            <input
              type="url"
              required
              placeholder="Photo URL"
              value={newStory.imageUrl}
              onChange={(e) => setNewStory({ ...newStory, imageUrl: e.target.value })}
              className="input-field"
            />
            <textarea
              rows={3}
              required
              placeholder="Couple quote..."
              value={newStory.quote}
              onChange={(e) => setNewStory({ ...newStory, quote: e.target.value })}
              className="input-field"
            />
            <button type="submit" className="btn-primary">
              Publish Story
            </button>
          </form>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-charcoal">Published Stories</h2>
            {stories.map((st) => (
              <div key={st._id} className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <p className="font-semibold text-charcoal">{st.coupleNames}</p>
                  <p className="text-xs text-charcoal-muted">{st.location}</p>
                  <p className="mt-1 text-xs text-stone-500">{st.quote}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteStory(st._id)}
                  className="text-rose-600 hover:text-rose-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'options' && (
        <form onSubmit={handleSaveOptions} className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 max-w-3xl">
          <h2 className="font-display text-xl font-bold text-charcoal">
            Manage Religion & Community Options
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold">Religions (comma separated)</label>
            <textarea
              rows={2}
              value={options.religionsText}
              onChange={(e) => setOptions({ ...options, religionsText: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Communities (comma separated)</label>
            <textarea
              rows={3}
              value={options.communitiesText}
              onChange={(e) => setOptions({ ...options, communitiesText: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Mother Tongues (comma separated)</label>
            <textarea
              rows={2}
              value={options.motherTonguesText}
              onChange={(e) => setOptions({ ...options, motherTonguesText: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-primary">
            Save Platform Options
          </button>
        </form>
      )}
    </div>
  );
}
