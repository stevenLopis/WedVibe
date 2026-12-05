export default function PrivacyPolicy() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-charcoal">Privacy Policy</h1>
      <p className="mt-2 text-xs text-charcoal-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-charcoal-muted card-elegant p-8">
        <section>
          <h2 className="font-display text-lg font-bold text-burgundy">1. Information We Collect</h2>
          <p className="mt-2">
            WedVibe collects registration details (name, email, mobile number, gender, date of
            birth) and matrimonial profile attributes you voluntarily provide such as education,
            career, family background, lifestyle, and partner preferences.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold text-burgundy">2. Privacy Controls</h2>
          <p className="mt-2">
            You control who can view your photos, income, family details, and contact information
            from Account Settings. Private chat is strictly restricted to mutual matches where an
            interest request has been accepted.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold text-burgundy">3. Data Security & Deletion</h2>
          <p className="mt-2">
            Passwords are hashed using bcrypt and never stored in plain text. You may permanently
            delete your account and associated profile at any time from Account Settings.
          </p>
        </section>
      </div>
    </div>
  );
}
