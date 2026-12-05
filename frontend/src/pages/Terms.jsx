export default function Terms() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-charcoal">Terms & Conditions</h1>
      <p className="mt-2 text-xs text-charcoal-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-charcoal-muted card-elegant p-8">
        <section>
          <h2 className="font-display text-lg font-bold text-burgundy">1. Eligibility</h2>
          <p className="mt-2">
            Members must be at least 18 years of age and legally eligible for marriage under
            applicable laws. WedVibe is strictly for genuine matrimonial matchmaking.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold text-burgundy">2. Code of Conduct</h2>
          <p className="mt-2">
            Harassment, misrepresentation, spam, or financial solicitation is strictly prohibited and
            results in immediate account suspension. Members can block and report abusive profiles
            or messages at any time.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold text-burgundy">3. Memberships & Payments</h2>
          <p className="mt-2">
            Paid Gold and Platinum memberships are activated only after server-side Razorpay payment
            signature verification.
          </p>
        </section>
      </div>
    </div>
  );
}
