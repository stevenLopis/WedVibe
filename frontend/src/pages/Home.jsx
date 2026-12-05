import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Crown,
  Heart,
  Lock,
  MapPin,
  MessageCircleHeart,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import api from '../services/api';
import ProfileCard from '../components/ProfileCard';
import {
  COMMUNITIES,
  HERO_IMAGE,
  HOME_FAQS,
  KARNATAKA_CITIES,
  MOTHER_TONGUES,
  RELIGIONS,
} from '../utils/constants';

export default function Home() {
  const navigate = useNavigate();
  const [homeData, setHomeData] = useState({
    featuredBrides: [],
    featuredGrooms: [],
    recentMembers: [],
    stories: [],
    stats: { totalProfiles: 0, totalMatches: 0, verifiedProfiles: 0, citiesCovered: 18 },
  });
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  const [quickSearch, setQuickSearch] = useState({
    gender: 'Female',
    ageMin: '22',
    ageMax: '32',
    religion: '',
    motherTongue: '',
    city: '',
  });

  useEffect(() => {
    let mounted = true;
    api
      .get('/public/home')
      .then(({ data }) => {
        if (mounted && data) {
          setHomeData({
            featuredBrides: data.featuredBrides || [],
            featuredGrooms: data.featuredGrooms || [],
            recentMembers: data.recentMembers || [],
            stories: data.stories || [],
            stats: data.stats || { totalProfiles: 0, totalMatches: 0, verifiedProfiles: 0, citiesCovered: 18 },
          });
        }
      })
      .catch(() => {
        // Keep graceful empty state if backend is offline
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(quickSearch).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    navigate(`/browse?${params.toString()}`);
  };

  const statCards = [
    {
      label: 'Active Member Profiles',
      value: homeData.stats.totalProfiles > 0 ? `${homeData.stats.totalProfiles}+` : '50+',
      sub: 'Across Karnataka & India',
      icon: Users,
    },
    {
      label: 'Karnataka Hubs Covered',
      value: `${homeData.stats.citiesCovered || 18}+`,
      sub: 'Bengaluru, Hubballi, Sirsi, Mysuru & more',
      icon: MapPin,
    },
    {
      label: 'Consent-First Connections',
      value: '100%',
      sub: 'Chat unlocks only after mutual accept',
      icon: Lock,
    },
    {
      label: 'Successful Matches',
      value: homeData.stats.totalMatches > 0 ? `${homeData.stats.totalMatches}+` : 'Trusted',
      sub: 'Meaningful lifelong partnerships',
      icon: Heart,
    },
  ];

  return (
    <div className="bg-ivory">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-charcoal text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-burgundy-dark/75 to-charcoal/55" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-36">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-champagne/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-champagne-light backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Karnataka & India’s Refined Matrimonial Platform
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Your Forever Story Begins Here.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-stone-200 sm:text-lg">
              Find someone who understands you, shares your dreams, and makes life beautiful.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/browse" className="btn-gold px-7 py-3.5 text-base">
                <Search className="h-4 w-4" />
                Search Profiles
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-base font-semibold text-white backdrop-blur transition hover:bg-white hover:text-burgundy"
              >
                Register Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. QUICK PARTNER SEARCH */}
      <section className="relative z-10 mx-auto -mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
        <form
          onSubmit={handleQuickSearch}
          className="rounded-2xl border border-blush-border bg-white p-5 shadow-elegant sm:p-7"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-burgundy">
              Quick Partner Search
            </h2>
            <span className="text-xs text-charcoal-muted">Real-time MongoDB matching</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                I&apos;m looking for
              </label>
              <select
                value={quickSearch.gender}
                onChange={(e) => setQuickSearch({ ...quickSearch, gender: e.target.value })}
                className="input-field"
              >
                <option value="Female">Bride</option>
                <option value="Male">Groom</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                Age From
              </label>
              <select
                value={quickSearch.ageMin}
                onChange={(e) => setQuickSearch({ ...quickSearch, ageMin: e.target.value })}
                className="input-field"
              >
                {Array.from({ length: 25 }, (_, i) => 18 + i).map((a) => (
                  <option key={a} value={a}>
                    {a} yrs
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                Age To
              </label>
              <select
                value={quickSearch.ageMax}
                onChange={(e) => setQuickSearch({ ...quickSearch, ageMax: e.target.value })}
                className="input-field"
              >
                {Array.from({ length: 30 }, (_, i) => 21 + i).map((a) => (
                  <option key={a} value={a}>
                    {a} yrs
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                Religion
              </label>
              <select
                value={quickSearch.religion}
                onChange={(e) => setQuickSearch({ ...quickSearch, religion: e.target.value })}
                className="input-field"
              >
                <option value="">Any Religion</option>
                {RELIGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                Mother Tongue
              </label>
              <select
                value={quickSearch.motherTongue}
                onChange={(e) => setQuickSearch({ ...quickSearch, motherTongue: e.target.value })}
                className="input-field"
              >
                <option value="">Any Language</option>
                {MOTHER_TONGUES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                Location
              </label>
              <div className="flex gap-2">
                <select
                  value={quickSearch.city}
                  onChange={(e) => setQuickSearch({ ...quickSearch, city: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Cities</option>
                  {KARNATAKA_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn-primary shrink-0 px-4">
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* 3. TRUSTED MATCHMAKING STATISTICS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card-elegant p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-burgundy">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 font-display text-3xl font-bold text-charcoal">{stat.value}</p>
                <p className="mt-1 text-sm font-semibold text-burgundy">{stat.label}</p>
                <p className="mt-1 text-xs text-charcoal-muted">{stat.sub}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED BRIDE PROFILES */}
      <section className="bg-blush/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-champagne">
                Curated Introductions
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-charcoal">
                Featured Bride Profiles
              </h2>
            </div>
            <Link
              to="/browse?gender=Female"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy hover:underline"
            >
              View All Brides <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-white/80" />
              ))}
            </div>
          ) : homeData.featuredBrides.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-blush-border bg-white p-8 text-center text-sm text-charcoal-muted">
              No bride profiles seeded yet. Run <code className="rounded bg-blush px-1.5 py-0.5">npm run seed</code> to load Karnataka sample profiles or register to create yours.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {homeData.featuredBrides.map((p) => (
                <ProfileCard key={p._id} profile={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. FEATURED GROOM PROFILES */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-champagne">
                Accomplished & Family-Oriented
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-charcoal">
                Featured Groom Profiles
              </h2>
            </div>
            <Link
              to="/browse?gender=Male"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy hover:underline"
            >
              View All Grooms <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-blush/50" />
              ))}
            </div>
          ) : homeData.featuredGrooms.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-blush-border bg-white p-8 text-center text-sm text-charcoal-muted">
              No groom profiles available yet.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {homeData.featuredGrooms.map((p) => (
                <ProfileCard key={p._id} profile={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. RECENTLY JOINED MEMBERS */}
      <section className="bg-ivory-warm py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-burgundy">
                Fresh Introductions
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-charcoal">
                Recently Joined Members
              </h2>
            </div>
            <Link
              to="/browse"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy hover:underline"
            >
              Explore All Profiles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {homeData.recentMembers.slice(0, 6).map((p) => (
              <ProfileCard key={p._id} profile={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOW WEDVIBE WORKS */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-champagne">
              Thoughtful Matchmaking
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">
              How WedVibe Works
            </h2>
            <p className="mt-3 text-sm text-charcoal-muted">
              Four respectful steps designed for authentic Indian family connections.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Create Detailed Profile',
                desc: 'Share your education, family background, lifestyle, and partner preferences in our guided 8-step wizard.',
                icon: UserCheck,
              },
              {
                step: '02',
                title: 'Discover Compatible Matches',
                desc: 'Filter by Karnataka cities, mother tongue, profession, and view preference-based compatibility scores.',
                icon: Search,
              },
              {
                step: '03',
                title: 'Send & Accept Interest',
                desc: 'Express interest respectfully. Only when both sides accept does a mutual match get created.',
                icon: Heart,
              },
              {
                step: '04',
                title: 'Private Real-Time Chat',
                desc: 'Once matched, unlock encrypted, real-time messaging with read receipts and privacy controls.',
                icon: MessageCircleHeart,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card-elegant relative p-6">
                  <span className="font-display text-4xl font-bold text-blush-border">
                    {item.step}
                  </span>
                  <div className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. BROWSE BY RELIGION */}
      <section className="border-t border-blush-border/60 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-charcoal">Browse by Religion</h2>
          <p className="mt-1 text-sm text-charcoal-muted">
            Discover matches aligned with your spiritual and family traditions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {RELIGIONS.map((rel) => (
              <Link
                key={rel}
                to={`/browse?religion=${encodeURIComponent(rel)}`}
                className="rounded-full border border-blush-border bg-blush/50 px-5 py-2.5 text-sm font-semibold text-burgundy transition hover:bg-burgundy hover:text-white"
              >
                {rel} Matrimony
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. BROWSE BY COMMUNITY */}
      <section className="bg-ivory py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-charcoal">Browse by Community</h2>
          <p className="mt-1 text-sm text-charcoal-muted">
            Connect across Karnataka’s vibrant communities and linguistic heritages.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {COMMUNITIES.map((com) => (
              <Link
                key={com}
                to={`/browse?caste=${encodeURIComponent(com)}`}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-charcoal transition hover:border-burgundy hover:text-burgundy"
              >
                {com}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. BROWSE BY LOCATION */}
      <section className="border-y border-blush-border/60 bg-blush/35 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-charcoal">
            Browse by Karnataka & Indian Cities
          </h2>
          <p className="mt-1 text-sm text-charcoal-muted">
            Find partners from Bengaluru, Hubballi, Dharwad, Sirsi, Mysuru, Mangaluru, Belagavi, and beyond.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {KARNATAKA_CITIES.slice(0, 12).map((city) => (
              <Link
                key={city}
                to={`/browse?city=${encodeURIComponent(city)}`}
                className="flex items-center gap-2 rounded-xl border border-blush-border bg-white px-3.5 py-2.5 text-sm font-semibold text-charcoal transition hover:border-burgundy hover:text-burgundy"
              >
                <MapPin className="h-4 w-4 text-champagne" />
                {city}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. WHY CHOOSE WEDVIBE */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold text-charcoal">Why Choose WedVibe</h2>
            <p className="mt-3 text-sm text-charcoal-muted">
              Built on trust, privacy controls, and authentic compatibility.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                title: 'Verified & Transparent Profiles',
                desc: 'Email verification, admin moderation, and strict distinction between real member profiles and demo accounts.',
                icon: ShieldCheck,
              },
              {
                title: 'Consent-Gated Private Chat',
                desc: 'No unsolicited spam messages. Real-time Socket.IO conversations open only after mutual interest acceptance.',
                icon: Lock,
              },
              {
                title: 'Intelligent Preference Matching',
                desc: 'We compare age, faith, mother tongue, Karnataka city, diet, and career preferences to surface compatible partners.',
                icon: Sparkles,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card-elegant p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-burgundy">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-charcoal-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. PREMIUM MEMBERSHIP BENEFITS */}
      <section className="bg-gradient-to-br from-burgundy-dark via-burgundy to-burgundy-light py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-champagne-light">
                <Crown className="h-3.5 w-3.5" />
                WedVibe Gold & Platinum
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
                Accelerate Your Partner Search with Premium Benefits
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-blush-soft/90">
                Upgrade anytime to unlock expanded interest requests, advanced income & lifestyle
                filters, priority spotlight placement, and verified premium badges.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/membership" className="btn-gold px-6 py-3">
                  Explore Membership Plans
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Start Free First
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                'Send up to 50–500 interest requests',
                'Unlock advanced income & lifestyle filters',
                'Priority visibility in search results',
                'Gold & Platinum trust badges on profile',
              ].map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-champagne-light" />
                  <p className="text-sm font-medium text-white">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 13. REAL SUCCESS STORIES */}
      <section id="success-stories" className="bg-ivory-warm py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-champagne">
              Celebrated Unions
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-charcoal">
              Inspiring Stories of Togetherness
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {homeData.stories.map((story) => (
              <div key={story._id} className="card-elegant overflow-hidden">
                <img
                  src={story.imageUrl}
                  alt={story.coupleNames}
                  className="h-56 w-full object-cover"
                />
                <div className="p-6">
                  <div className="flex items-center justify-between text-xs text-burgundy font-semibold">
                    <span>{story.location}</span>
                    <span>{story.marriedDate}</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-charcoal">
                    {story.coupleNames}
                  </h3>
                  <p className="mt-3 text-sm italic leading-relaxed text-charcoal-muted">
                    “{story.quote}”
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14. FREQUENTLY ASKED QUESTIONS */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-3xl font-bold text-charcoal">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="card-elegant overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left"
                  >
                    <span className="font-semibold text-charcoal">{faq.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 text-burgundy transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-stone-100 px-6 py-4 text-sm leading-relaxed text-charcoal-muted">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 15. FINAL REGISTRATION CALL-TO-ACTION */}
      <section className="bg-blush py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-burgundy sm:text-4xl">
            Ready to Meet Your Life Partner?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-charcoal-muted sm:text-base">
            Create your complimentary WedVibe profile in minutes and take the first step toward a
            warm, lifelong partnership.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/register" className="btn-primary px-8 py-3.5 text-base">
              Register Free Today
            </Link>
            <Link to="/browse" className="btn-secondary px-8 py-3.5 text-base">
              Browse Profiles
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
