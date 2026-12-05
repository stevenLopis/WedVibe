import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-blush-border bg-charcoal text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              A trusted Indian matrimonial platform built with dignity, family values, and modern
              privacy-first matchmaking across Karnataka and India.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-champagne/10 px-3 py-1 text-xs font-medium text-champagne-light">
              <ShieldCheck className="h-4 w-4" />
              Safe & Verified Matchmaking
            </div>
          </div>

          <div>
            <h4 className="font-display text-base font-semibold text-white">Explore WedVibe</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/browse" className="transition hover:text-champagne-light">
                  Browse Profiles
                </Link>
              </li>
              <li>
                <Link to="/membership" className="transition hover:text-champagne-light">
                  Membership Plans
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-champagne-light">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-champagne-light">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-champagne-light">
                  Create Free Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-base font-semibold text-white">Karnataka Hubs</h4>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Dharwad', 'Sirsi', 'Belagavi', 'Udupi'].map(
                (city) => (
                  <li key={city}>
                    <Link
                      to={`/browse?city=${encodeURIComponent(city)}`}
                      className="transition hover:text-champagne-light"
                    >
                      {city}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-base font-semibold text-white">Legal & Support</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/privacy-policy" className="transition hover:text-champagne-light">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-champagne-light">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition hover:text-champagne-light">
                  Admin Portal
                </Link>
              </li>
              <li className="flex items-center gap-2 pt-2 text-stone-400">
                <Mail className="h-4 w-4 text-champagne" />
                care@wedvibe.in
              </li>
              <li className="flex items-center gap-2 text-stone-400">
                <Phone className="h-4 w-4 text-champagne" />
                +91 80 4123 9876
              </li>
              <li className="flex items-center gap-2 text-stone-400">
                <MapPin className="h-4 w-4 text-champagne" />
                Indiranagar, Bengaluru, Karnataka
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-800 pt-6 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} WedVibe Matrimony. Crafted with care for lifelong bonds.</p>
          <p>Demo Karnataka profiles are clearly marked and fictional.</p>
        </div>
      </div>
    </footer>
  );
}
