import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-burgundy to-burgundy-light text-white shadow-sm ring-2 ring-champagne/40 transition-transform group-hover:scale-105">
        <Heart className="h-5 w-5 fill-champagne-light text-champagne-light" />
      </div>
      <div className="leading-tight">
        <span
          className={`font-display text-2xl font-bold tracking-tight ${
            light ? 'text-white' : 'text-burgundy'
          }`}
        >
          Wed<span className="text-champagne">Vibe</span>
        </span>
        <p
          className={`text-[10px] font-medium uppercase tracking-[0.2em] ${
            light ? 'text-blush-soft/80' : 'text-charcoal-muted'
          }`}
        >
          Matrimony
        </p>
      </div>
    </Link>
  );
}
