import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import api, { getApiError } from '../services/api';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(
    token ? 'Verifying your email address...' : 'Missing verification token.'
  );

  useEffect(() => {
    if (!token) return;
    api
      .post('/auth/verify-email', { token })
      .then(({ data }) => {
        setStatus('success');
        setMessage(data.message || 'Email verified successfully!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(getApiError(err));
      });
  }, [token]);

  return (
    <div className="bg-blush/35 py-20 px-4">
      <div className="mx-auto max-w-md card-elegant p-8 text-center">
        {status === 'loading' && <p className="text-sm text-charcoal-muted">{message}</p>}
        {status === 'success' && (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h1 className="mt-4 font-display text-2xl font-bold text-charcoal">Email Verified</h1>
            <p className="mt-2 text-sm text-charcoal-muted">{message}</p>
            <Link to="/dashboard" className="btn-primary mt-6">
              Go to Dashboard
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle className="mx-auto h-12 w-12 text-rose-600" />
            <h1 className="mt-4 font-display text-2xl font-bold text-charcoal">Verification Failed</h1>
            <p className="mt-2 text-sm text-charcoal-muted">{message}</p>
            <Link to="/login" className="btn-secondary mt-6">
              Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
