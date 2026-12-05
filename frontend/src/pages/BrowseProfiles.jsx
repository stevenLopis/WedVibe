import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import ProfileCard from '../components/ProfileCard';
import {
  DIET_OPTIONS,
  INDIAN_STATES,
  KARNATAKA_CITIES,
  MARITAL_STATUSES,
  MOTHER_TONGUES,
  QUALIFICATIONS,
  RELIGIONS,
} from '../utils/constants';

const INITIAL_FILTERS = {
  search: '',
  gender: '',
  ageMin: '',
  ageMax: '',
  heightMin: '',
  heightMax: '',
  religion: '',
  caste: '',
  motherTongue: '',
  education: '',
  occupation: '',
  maritalStatus: '',
  minIncome: '',
  state: '',
  city: '',
  diet: '',
  sort: 'newest',
};

export default function BrowseProfiles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    gender: searchParams.get('gender') || '',
    ageMin: searchParams.get('ageMin') || '',
    ageMax: searchParams.get('ageMax') || '',
    religion: searchParams.get('religion') || '',
    caste: searchParams.get('caste') || '',
    motherTongue: searchParams.get('motherTongue') || '',
    city: searchParams.get('city') || '',
  }));
  const [page, setPage] = useState(1);
  const [profiles, setProfiles] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const fetchProfiles = useCallback(async (activeFilters, activePage) => {
    setLoading(true);
    try {
      const params = { page: activePage, limit: 12 };
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) params[k] = v;
      });
      const { data } = await api.get('/profiles', { params });
      setProfiles(data.profiles || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfiles(filters, page);
  }, [filters, page, fetchProfiles]);

  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(INITIAL_FILTERS);
    setSearchParams({});
  };

  const handleSendInterest = async (targetUserId) => {
    try {
      const { data } = await api.post(`/interests/${targetUserId}`);
      toast.success(data.message);
      fetchProfiles(filters, page);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleToggleShortlist = async (targetUserId, isShortlisted) => {
    try {
      if (isShortlisted) {
        await api.delete(`/shortlist/${targetUserId}`);
        toast.success('Removed from shortlist.');
      } else {
        await api.post(`/shortlist/${targetUserId}`);
        toast.success('Added to shortlist.');
      }
      fetchProfiles(filters, page);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-charcoal">Browse Matrimonial Profiles</h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            {pagination.total} profile{pagination.total === 1 ? '' : 's'} matching your criteria
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search name, city, caste, role..."
              className="input-field pl-9 w-64"
            />
          </div>

          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="input-field w-44"
          >
            <option value="newest">Sort: Newest</option>
            <option value="relevance">Sort: Relevance</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="btn-secondary lg:hidden"
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden'
          } lg:block card-elegant h-fit p-5 space-y-4`}
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-display text-lg font-bold text-burgundy">Search Filters</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Looking For</label>
            <select
              value={filters.gender}
              onChange={(e) => handleFilterChange('gender', e.target.value)}
              className="input-field"
            >
              <option value="">Recommended Match (Auto)</option>
              <option value="Female">Bride (Female)</option>
              <option value="Male">Groom (Male)</option>
              <option value="all">All Profiles</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Age Min</label>
              <input
                type="number"
                min={18}
                max={75}
                value={filters.ageMin}
                onChange={(e) => handleFilterChange('ageMin', e.target.value)}
                placeholder="21"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Age Max</label>
              <input
                type="number"
                min={18}
                max={80}
                value={filters.ageMax}
                onChange={(e) => handleFilterChange('ageMax', e.target.value)}
                placeholder="35"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Min Height (cm)</label>
              <input
                type="number"
                value={filters.heightMin}
                onChange={(e) => handleFilterChange('heightMin', e.target.value)}
                placeholder="150"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Max Height (cm)</label>
              <input
                type="number"
                value={filters.heightMax}
                onChange={(e) => handleFilterChange('heightMax', e.target.value)}
                placeholder="195"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Religion</label>
            <select
              value={filters.religion}
              onChange={(e) => handleFilterChange('religion', e.target.value)}
              className="input-field"
            >
              <option value="">Any Religion</option>
              {RELIGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Caste / Community</label>
            <input
              type="text"
              value={filters.caste}
              onChange={(e) => handleFilterChange('caste', e.target.value)}
              placeholder="e.g. Lingayat, Brahmin, Bunt"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Mother Tongue</label>
            <select
              value={filters.motherTongue}
              onChange={(e) => handleFilterChange('motherTongue', e.target.value)}
              className="input-field"
            >
              <option value="">Any Language</option>
              {MOTHER_TONGUES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Education</label>
            <select
              value={filters.education}
              onChange={(e) => handleFilterChange('education', e.target.value)}
              className="input-field"
            >
              <option value="">Any Qualification</option>
              {QUALIFICATIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Occupation</label>
            <input
              type="text"
              value={filters.occupation}
              onChange={(e) => handleFilterChange('occupation', e.target.value)}
              placeholder="e.g. Software, Doctor, Architect"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Marital Status</label>
            <select
              value={filters.maritalStatus}
              onChange={(e) => handleFilterChange('maritalStatus', e.target.value)}
              className="input-field"
            >
              <option value="">Any</option>
              {MARITAL_STATUSES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Min Annual Income (Lakhs)</label>
            <input
              type="number"
              min={0}
              value={filters.minIncome}
              onChange={(e) => handleFilterChange('minIncome', e.target.value)}
              placeholder="e.g. 10"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">State</label>
            <select
              value={filters.state}
              onChange={(e) => handleFilterChange('state', e.target.value)}
              className="input-field"
            >
              <option value="">Any State</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">City</label>
            <select
              value={filters.city}
              onChange={(e) => handleFilterChange('city', e.target.value)}
              className="input-field"
            >
              <option value="">Any City</option>
              {KARNATAKA_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Diet</label>
            <select
              value={filters.diet}
              onChange={(e) => handleFilterChange('diet', e.target.value)}
              className="input-field"
            >
              <option value="">Any Diet</option>
              {DIET_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : profiles.length === 0 ? (
            <div className="card-elegant p-12 text-center">
              <Search className="mx-auto h-10 w-10 text-burgundy/50" />
              <h3 className="mt-4 font-display text-xl font-bold text-charcoal">
                No Matching Profiles Found
              </h3>
              <p className="mt-2 text-sm text-charcoal-muted">
                Try broadening your age range, location, or community filters.
              </p>
              <button type="button" onClick={resetFilters} className="btn-primary mt-5">
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {profiles.map((p) => (
                  <ProfileCard
                    key={p._id}
                    profile={p}
                    onSendInterest={handleSendInterest}
                    onToggleShortlist={handleToggleShortlist}
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-secondary py-2 text-xs"
                  >
                    Previous
                  </button>
                  <span className="px-4 text-sm font-medium text-charcoal-muted">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn-secondary py-2 text-xs"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
