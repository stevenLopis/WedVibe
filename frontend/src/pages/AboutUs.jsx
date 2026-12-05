import { Heart, Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutUs() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-champagne">
          Our Story & Mission
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-charcoal">About WedVibe</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-charcoal-muted">
          WedVibe brings together the warmth of Indian family matchmaking and the clarity, safety,
          and transparency of modern technology.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Heart,
            title: 'Rooted in Respect',
            text: 'Designed for individuals and families across Karnataka and India seeking compatible lifelong companionships.',
          },
          {
            icon: Lock,
            title: 'Consent-Gated Privacy',
            text: 'Private messaging opens only after both members mutually accept an interest request. Your photos and contact details stay under your control.',
          },
          {
            icon: ShieldCheck,
            title: 'Honest Moderation',
            text: 'Active safety reporting, blocking tools, email verification, and clear demo account labeling ensure zero false claims.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card-elegant p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-burgundy">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-charcoal">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{item.text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl bg-blush/60 p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-burgundy">Start Your Search Today</h2>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/register" className="btn-primary">
            Register Free
          </Link>
          <Link to="/browse" className="btn-secondary">
            Browse Profiles
          </Link>
        </div>
      </div>
    </div>
  );
}
