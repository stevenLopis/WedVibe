import { useEffect, useState } from 'react';
import { Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../../services/api';

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports');
      setReports(data.reports || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleAction = async (id, status, suspendReportedUser = false) => {
    try {
      await api.put(`/admin/reports/${id}`, {
        status,
        suspendReportedUser,
        adminNotes: suspendReportedUser ? 'Account suspended after safety review' : `Marked ${status}`,
      });
      toast.success('Report updated.');
      loadReports();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-charcoal">Reported Profiles & Messages</h1>
        <p className="text-sm text-charcoal-muted">
          Investigate member safety reports and take moderation action.
        </p>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-charcoal-muted">Loading reports...</p>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <Flag className="mx-auto h-10 w-10 text-stone-300" />
          <p className="mt-3 text-sm text-charcoal-muted">No safety reports submitted.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r._id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-semibold uppercase text-burgundy">
                    {r.targetType} report
                  </span>
                  <span
                    className={`ml-2 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      r.status === 'open'
                        ? 'bg-amber-100 text-amber-800'
                        : r.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {r.status}
                  </span>
                  <h3 className="mt-2 font-bold text-charcoal">{r.reason}</h3>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    Reported User: <span className="font-semibold">{r.reportedUser?.fullName}</span> (
                    {r.reportedUser?.email}) • Reporter: {r.reporter?.fullName}
                  </p>
                  {r.details && <p className="mt-2 text-sm text-charcoal">{r.details}</p>}
                  {r.messageId?.text && (
                    <div className="mt-2 rounded-xl bg-stone-100 p-3 text-xs text-charcoal">
                      Reported message: “{r.messageId.text}”
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleAction(r._id, 'resolved', false)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    Mark Resolved
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(r._id, 'dismissed', false)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(r._id, 'resolved', true)}
                    className="rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                  >
                    Resolve & Suspend User
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
