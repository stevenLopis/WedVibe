import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Crown, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function MembershipPlans() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [myMembership, setMyMembership] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/memberships/plans'),
      user ? api.get('/memberships/my') : Promise.resolve({ data: null }),
    ])
      .then(([plansRes, myRes]) => {
        setPlans(plansRes.data.plans || []);
        if (myRes.data) setMyMembership(myRes.data.membership);
      })
      .catch((err) => toast.error(getApiError(err)))
      .finally(() => setLoading(false));
  }, [user]);

  const handleChoose = (planId) => {
    if (!user) {
      navigate('/register');
      return;
    }
    if (planId === 'free') {
      navigate('/dashboard');
      return;
    }
    navigate(`/checkout?plan=${planId}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3.5 py-1 text-xs font-semibold text-burgundy">
          <Crown className="h-3.5 w-3.5 text-champagne" />
          Transparent Membership Plans
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-charcoal">
          Choose Your WedVibe Plan
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-charcoal-muted">
          Start free and upgrade anytime with secure Razorpay verification.
        </p>
      </div>

      {myMembership && (
        <div className="rounded-2xl border border-champagne/40 bg-champagne-soft/60 p-4 text-center text-sm">
          Current Active Plan:{' '}
          <span className="font-bold uppercase text-burgundy">{myMembership.plan}</span> •{' '}
          Interests used: {myMembership.interestsSentCount} / {myMembership.interestLimit}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-charcoal-muted">Loading plans...</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = user?.membershipPlan === plan.id;
            return (
              <div
                key={plan.id}
                className={`card-elegant flex flex-col justify-between p-7 ${
                  plan.popular ? 'border-2 border-burgundy ring-4 ring-blush' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-charcoal">{plan.name}</h2>
                    {plan.popular && (
                      <span className="rounded-full bg-burgundy px-3 py-0.5 text-[11px] font-bold text-white">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-charcoal-muted">{plan.tagline}</p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold text-burgundy">
                      {plan.priceINR === 0 ? 'Free' : `₹${plan.priceINR.toLocaleString('en-IN')}`}
                    </span>
                    {plan.priceINR > 0 && (
                      <span className="text-xs text-charcoal-muted">
                        / {plan.durationDays} days
                      </span>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3 text-sm">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-charcoal">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => handleChoose(plan.id)}
                  className={`mt-8 w-full py-3 ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {isCurrent
                    ? 'Current Plan'
                    : plan.priceINR === 0
                      ? 'Continue Free'
                      : `Upgrade to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Comparison Table */}
      <div className="card-elegant overflow-hidden">
        <div className="border-b border-blush-border/70 bg-blush/40 px-6 py-4">
          <h3 className="font-display text-xl font-bold text-charcoal">Plan Comparison</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-ivory-warm text-xs uppercase text-charcoal-muted">
              <tr>
                <th className="px-6 py-3.5">Feature</th>
                <th className="px-6 py-3.5">Free</th>
                <th className="px-6 py-3.5">Gold</th>
                <th className="px-6 py-3.5">Platinum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {[
                ['Create & Manage Profile', true, true, true],
                ['Browse Profiles & Search', true, true, true],
                ['Interest Requests Limit', '5', '50', '500'],
                ['Real-Time Chat (after match)', true, true, true],
                ['Advanced Income & Lifestyle Filters', false, true, true],
                ['Premium Badge', false, true, true],
                ['Priority Search Visibility', false, false, true],
                ['Priority Member Support', false, false, true],
              ].map(([feature, freeVal, goldVal, platVal]) => (
                <tr key={feature}>
                  <td className="px-6 py-3.5 font-medium text-charcoal">{feature}</td>
                  {[freeVal, goldVal, platVal].map((val, idx) => (
                    <td key={idx} className="px-6 py-3.5">
                      {typeof val === 'boolean' ? (
                        val ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <X className="h-4 w-4 text-stone-300" />
                        )
                      ) : (
                        <span className="font-semibold text-burgundy">{val}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {!user && (
        <div className="text-center">
          <Link to="/register" className="btn-primary">
            Create Free Account First
          </Link>
        </div>
      )}
    </div>
  );
}
