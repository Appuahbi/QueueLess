import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import api from '../utils/api';
import { formatWaitTime } from '../utils/helpers';
import { Ticket, Clock, MapPin, ChevronRight, Loader2 } from 'lucide-react';

export default function MyTokensPage() {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');

  useEffect(() => {
    api.get('/tokens/my')
      .then((res) => setTokens(res.data.tokens))
      .finally(() => setLoading(false));
  }, []);

  const filtered = tokens.filter((t) => {
    if (filter === 'active') return ['waiting', 'called', 'serving'].includes(t.status);
    if (filter === 'past') return ['completed', 'cancelled', 'noshow'].includes(t.status);
    return true;
  });

  return (
    <Layout>
      <div className="space-y-5 pb-20 md:pb-0 animate-fade-in">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">My Tokens</h1>
          <p className="text-surface-500 text-sm mt-1">Track all your queue bookings</p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-surface-100 p-1 rounded-xl w-fit">
          {['active', 'past', 'all'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize
                ${filter === f ? 'bg-white shadow-sm text-surface-900' : 'text-surface-500'}`}>
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-brand-500" /></div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-12">
            <Ticket className="w-12 h-12 text-surface-200 mx-auto mb-3" />
            <p className="font-semibold text-surface-700">No tokens found</p>
            <p className="text-sm text-surface-400 mt-1">
              {filter === 'active' ? 'Book a token at a nearby place' : 'Your past tokens will appear here'}
            </p>
            {filter === 'active' && (
              <Link to="/places" className="btn-primary inline-flex mt-4 text-sm">Find Places</Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((token) => (
              <Link key={token._id} to={`/tokens/${token._id}`}>
                <div className="card hover:shadow-md transition-all hover:-translate-y-0.5">
                  <div className="flex items-center gap-4">
                    <div className="text-center min-w-[56px]">
                      <div className="token-display text-2xl font-bold text-brand-600">{String(token.tokenNumber).padStart(3,'0')}</div>
                      <span className={`badge-${token.status} mt-1`}>{token.status}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-surface-900 truncate">{token.placeId?.name}</p>
                      <p className="text-xs text-surface-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 flex-shrink-0" />{token.placeId?.address}
                      </p>
                      <p className="text-xs text-surface-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />{new Date(token.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-surface-300 flex-shrink-0" />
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
