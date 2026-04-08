import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import api from '../utils/api';
import { formatWaitTime, placeTypeIcon, t } from '../utils/helpers';
import { MapPin, Ticket, Clock, Bell, ChevronRight, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useAuth();
  const { on, off } = useSocket();
  const lang = user?.language || 'en';

  const [activeTokens, setActiveTokens] = useState([]);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  // Listen for real-time token updates
  useEffect(() => {
    const handler = ({ tokenId, status }) => {
      setActiveTokens((prev) =>
        prev.map((t) => (t._id === tokenId ? { ...t, status } : t))
      );
      if (status === 'called') toast.success('🔔 Your number is being called! Head to the counter.', { duration: 6000 });
    };
    on('token_status_update', handler);
    return () => off('token_status_update', handler);
  }, [on, off]);

  useEffect(() => {
    const handler = ({ tokenNumber, ahead }) => {
      toast(`🕐 ${ahead} tokens ahead of you — get ready!`, { icon: '⏰', duration: 5000 });
    };
    on('your_turn_soon', handler);
    return () => off('your_turn_soon', handler);
  }, [on, off]);

  const loadData = async () => {
    try {
      const [tokenRes, placesRes] = await Promise.all([
        api.get('/tokens/my'),
        api.get('/places?radius=5000'),
      ]);
      setActiveTokens(tokenRes.data.tokens.filter((t) => ['waiting', 'called', 'serving'].includes(t.status)));
      setNearbyPlaces(placesRes.data.places.slice(0, 4));
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Layout>
      <div className="space-y-6 pb-20 md:pb-0 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-surface-500 text-sm">{greeting} 👋</p>
            <h1 className="font-display text-2xl font-bold text-surface-900 mt-0.5">{t(lang, 'welcome')}, {user?.name?.split(' ')[0]}!</h1>
          </div>
          <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </div>

        {/* Active Tokens */}
        {activeTokens.length > 0 && (
          <section>
            <h2 className="font-display font-semibold text-surface-800 mb-3 flex items-center gap-2">
              <Bell className="w-4 h-4 text-accent-500" />
              Active Tokens
            </h2>
            <div className="space-y-3">
              {activeTokens.map((token) => (
                <Link key={token._id} to={`/tokens/${token._id}`}>
                  <div className="card border-l-4 border-l-brand-500 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="token-display text-3xl font-bold text-brand-600">
                            {String(token.tokenNumber).padStart(3, '0')}
                          </div>
                          <div className="text-xs text-surface-400 mt-0.5">{t(lang, 'yourToken')}</div>
                        </div>
                        <div>
                          <p className="font-semibold text-surface-900">{token.placeId?.name}</p>
                          <p className="text-xs text-surface-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />{token.placeId?.address?.slice(0, 35)}…
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className={`badge-${token.status}`}>{token.status}</span>
                            <span className="text-xs text-surface-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />{formatWaitTime(token.estimatedWaitTime)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-surface-300" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Quick actions */}
        <section className="grid grid-cols-2 gap-3">
          <Link to="/places" className="card hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col items-center gap-2 py-6 text-center">
            <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center">
              <MapPin className="w-6 h-6 text-brand-600" />
            </div>
            <span className="font-semibold text-surface-800 text-sm">{t(lang, 'findPlaces')}</span>
          </Link>
          <Link to="/tokens" className="card hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col items-center gap-2 py-6 text-center">
            <div className="w-12 h-12 bg-accent-500/10 rounded-2xl flex items-center justify-center">
              <Ticket className="w-6 h-6 text-accent-500" />
            </div>
            <span className="font-semibold text-surface-800 text-sm">{t(lang, 'myTokens')}</span>
          </Link>
        </section>

        {/* Nearby Places */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold text-surface-800 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-500" /> Nearby Places
            </h2>
            <Link to="/places" className="text-xs text-brand-600 font-semibold hover:underline">See all</Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="card animate-pulse h-28 bg-surface-100" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {nearbyPlaces.map((place) => (
                <Link key={place._id} to={`/places/${place._id}`}>
                  <div className="card hover:shadow-md transition-all hover:-translate-y-0.5 h-full">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{placeTypeIcon(place.type)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-surface-900 truncate">{place.name}</p>
                        <p className="text-xs text-surface-500 truncate">{place.address}</p>
                        {place.queue ? (
                          <div className="mt-2 flex items-center gap-3">
                            <span className={`badge-${place.queue.status}`}>{place.queue.status}</span>
                            <span className="text-xs text-surface-600">
                              <span className="font-semibold text-brand-600">{place.queue.waitingCount}</span> waiting
                            </span>
                            <span className="text-xs text-surface-500">{formatWaitTime(place.queue.estimatedWait)}</span>
                          </div>
                        ) : (
                          <span className="mt-2 inline-block text-xs text-surface-400">No queue today</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
