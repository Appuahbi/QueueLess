import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import api from '../utils/api';
import { formatWaitTime, placeTypeIcon, placeTypeLabel } from '../utils/helpers';
import { Search, MapPin, Clock, Users, Filter } from 'lucide-react';

const TYPES = ['all', 'hospital', 'bank', 'government', 'other'];

export default function PlacesPage() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState(null);

  const fetchPlaces = useCallback(async (lat, lng) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (lat) { params.set('lat', lat); params.set('lng', lng); }
      if (type !== 'all') params.set('type', type);
      const res = await api.get(`/places?${params}`);
      setPlaces(res.data.places);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, [type]);

  useEffect(() => { fetchPlaces(coords?.lat, coords?.lng); }, [fetchPlaces, coords]);

  const locateMe = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); },
      () => { setLocating(false); }
    );
  };

  const filtered = places.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-5 pb-20 md:pb-0 animate-fade-in">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Find Places</h1>
          <p className="text-surface-500 text-sm mt-1">Discover nearby service centers</p>
        </div>

        {/* Search + locate */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hospitals, banks…" className="input-field pl-9" />
          </div>
          <button onClick={locateMe} disabled={locating}
            className="btn-secondary flex items-center gap-1.5 whitespace-nowrap text-sm">
            <MapPin className="w-4 h-4" />
            {locating ? 'Locating…' : 'Near Me'}
          </button>
        </div>

        {/* Type filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {TYPES.map((t) => (
            <button key={t} onClick={() => setType(t)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-sm font-medium transition-all
                ${type === t ? 'bg-brand-600 text-white shadow-sm' : 'bg-white text-surface-600 border border-surface-200 hover:border-brand-300'}`}>
              {t === 'all' ? '🏙️ All' : `${placeTypeIcon(t)} ${placeTypeLabel(t)}`}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="card animate-pulse h-28 bg-surface-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-4xl mb-3">🔍</div>
            <p className="font-semibold text-surface-700">No places found</p>
            <p className="text-surface-400 text-sm mt-1">Try a different filter or search term</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((place) => (
              <Link key={place._id} to={`/places/${place._id}`}>
                <div className="card hover:shadow-md transition-all hover:-translate-y-0.5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-surface-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                      {placeTypeIcon(place.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-surface-900">{place.name}</p>
                          <p className="text-xs text-surface-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />{place.address}
                          </p>
                        </div>
                        {place.queue && (
                          <span className={`badge-${place.queue.status} flex-shrink-0`}>{place.queue.status}</span>
                        )}
                      </div>

                      {place.queue ? (
                        <div className="mt-2 flex items-center gap-4 text-xs text-surface-600">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span className="font-semibold text-surface-800">{place.queue.waitingCount}</span> waiting
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />{formatWaitTime(place.queue.estimatedWait)}
                          </span>
                          <span>Serving <span className="font-semibold text-brand-600">#{place.queue.currentToken}</span></span>
                        </div>
                      ) : (
                        <p className="text-xs text-surface-400 mt-2">No active queue</p>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
