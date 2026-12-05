import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function Checkout() {
  const [params] = useSearchParams();
  const planId = params.get('plan') || 'gold';
  const { user, refreshAuth } = useAuth();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [razorpayConfigured, setRazorpayConfigured] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    api
      .get('/memberships/plans')
      .then(({ data }) => {
        const found = (data.plans || []).find((p) => p.id === planId);
        setPlan(found || null);
        setRazorpayConfigured(Boolean(data.razorpayConfigured));
      })
      .catch((err) => toast.error(getApiError(err)));
  }, [planId]);

  const handlePay = async () => {
    setProcessing(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        toast.error('Could not load Razorpay Checkout SDK.');
        setProcessing(false);
        return;
      }

      const { data } = await api.post('/memberships/create-order', { plan: planId });

      const options = {
        key: data.order.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'WedVibe Matrimony',
        description: `${plan?.name} Membership Plan`,
        order_id: data.order.id,
        prefill: {
          name: user?.fullName || '',
          email: user?.email || '',
          contact: user?.mobile || '',
        },
        theme: {
          color: '#7B1E3A',
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/memberships/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success(verifyRes.data.message);
            await refreshAuth();
            navigate('/dashboard');
          } catch (verifyErr) {
            toast.error(getApiError(verifyErr));
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        toast.error(resp.error?.description || 'Payment failed.');
      });
      rzp.open();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setProcessing(false);
    }
  };

  if (!plan) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <p className="text-sm text-charcoal-muted">Loading checkout summary...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-10 px-4">
      <div className="card-elegant p-8">
        <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-burgundy">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-charcoal">Membership Checkout</h1>
            <p className="text-xs text-charcoal-muted">
              Razorpay Test Mode with Server-Side HMAC Signature Verification
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-ivory-warm p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-xl font-bold text-burgundy">{plan.name} Plan</p>
              <p className="text-xs text-charcoal-muted">{plan.durationDays} days validity</p>
            </div>
            <p className="font-display text-3xl font-bold text-charcoal">
              ₹{plan.priceINR.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {!razorpayConfigured && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Razorpay Test Credentials Required</p>
                <p className="mt-1">
                  Configure <code className="rounded bg-amber-100 px-1">RAZORPAY_KEY_ID</code> and{' '}
                  <code className="rounded bg-amber-100 px-1">RAZORPAY_KEY_SECRET</code> in{' '}
                  <code className="rounded bg-amber-100 px-1">backend/.env</code> to process real
                  Razorpay test orders. Orders are never marked paid without server-side signature
                  verification.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 text-xs text-charcoal-muted">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Every payment is cryptographically verified on our Express backend before plan activation.</span>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={processing}
            onClick={handlePay}
            className="btn-primary flex-1 py-3"
          >
            <Lock className="h-4 w-4" />
            {processing ? 'Preparing Order...' : `Pay ₹${plan.priceINR.toLocaleString('en-IN')} via Razorpay`}
          </button>
          <Link to="/membership" className="btn-secondary py-3">
            Change Plan
          </Link>
        </div>
      </div>
    </div>
  );
}
