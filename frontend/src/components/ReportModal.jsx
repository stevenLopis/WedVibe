import { useState } from 'react';
import { Flag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';

const REASONS = [
  'Fake or misleading profile',
  'Inappropriate photos or content',
  'Harassment or abusive messages',
  'Spam or financial solicitation',
  'Already married / not genuine',
  'Other safety concern',
];

export default function ReportModal({
  open,
  onClose,
  reportedUserId,
  reportedName,
  targetType = 'profile',
  messageId = null,
  conversationId = null,
}) {
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/safety/report', {
        reportedUserId,
        targetType,
        messageId,
        conversationId,
        reason,
        details,
      });
      toast.success(data.message || 'Report submitted.');
      setDetails('');
      onClose();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-blush-border bg-white p-6 shadow-elegant">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2 text-burgundy">
            <Flag className="h-5 w-5" />
            <h3 className="font-display text-lg font-bold">
              Report {targetType === 'message' ? 'Message' : 'Profile'}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-charcoal">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-charcoal-muted">
            Reporting <span className="font-semibold text-charcoal">{reportedName || 'this member'}</span>.
            Our safety team reviews every report confidentially.
          </p>

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Reason</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-field"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">
              Additional Details (optional)
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide any context that helps our moderation team..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
