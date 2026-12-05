import { useEffect, useState } from 'react';
import { Award, Briefcase, Clock, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import ProfileCard from '../components/ProfileCard';

export default function RecommendedMatches() {
  const [data, setData] = useState({
    bestMatches: [],
    recommendedForYou: [],
    recentlyJoined: [],
    highlyEducated: [],
    professionals: [],
    nearby: [],
    preferredGender: null,
  });
  const [loading, setLoading] = useState(true);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/profiles/recommended');
      setData(res.data);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  const handleSendInterest = async (targetUserId) => {
    try {
      const res = await api.post(`/interests/${targetUserId}`);
      toast.success(res.data.message);
      loadRecommendations();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleToggleShortlist = async (targetUserId, isShortlisted) => {
    try {
      if (isShortlisted) {
        await api.delete(`/shortlist/${targetUserId}`);
        toast.success('Removed from shortlist.');
      } else {
        await api.post(`/shortlist/${targetUserId}`);
        toast.success('Added to shortlist.');
      }
      loadRecommendations();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-charcoal-muted">
        Calculating compatibility scores...
      </div>
    );
  }

  const targetNoun =
    data.preferredGender === 'Female'
      ? 'Brides'
      : data.preferredGender === 'Male'
        ? 'Grooms'
        : 'Matches';

  const sections = [
    {
      title: `Best Matching ${targetNoun}`,
      icon: Award,
      items: data.bestMatches || data.highlyCompatible || [],
    },
    {
      title: `Recently Joined ${targetNoun}`,
      icon: Clock,
      items: data.recentlyJoined || [],
    },
    {
      title: `Highly Educated ${targetNoun}`,
      icon: GraduationCap,
      items: data.highlyEducated || [],
    },
    {
      title: `Professional ${targetNoun}`,
      icon: Briefcase,
      items: data.professionals || [],
    },
    {
      title: `Nearby ${targetNoun}`,
      icon: MapPin,
      items: data.nearby || [],
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-champagne" />
          <h1 className="font-display text-3xl font-bold text-charcoal">
            Best Matches & Recommended {targetNoun}
          </h1>
        </div>
        <p className="mt-1 text-sm text-charcoal-muted">
          Curated {targetNoun.toLowerCase()} categories ranked by your age, religion, community,
          education, and location preferences.
        </p>
      </div>

      {sections.map((sec) => {
        if (!sec.items || sec.items.length === 0) return null;
        const Icon = sec.icon;
        return (
          <section key={sec.title}>
            <div className="mb-4 flex items-center gap-2">
              <Icon className="h-5 w-5 text-burgundy" />
              <h2 className="font-display text-2xl font-bold text-burgundy">{sec.title}</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {sec.items.map((p) => (
                <ProfileCard
                  key={`${sec.title}-${p._id}`}
                  profile={p}
                  onSendInterest={handleSendInterest}
                  onToggleShortlist={handleToggleShortlist}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
