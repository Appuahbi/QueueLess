import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import { useSocket } from '../contexts/SocketContext';
import api from '../utils/api';
import { formatWaitTime, placeTypeIcon } from '../utils/helpers';
import { MapPin, Clock, Users, Phone, Ticket, Loader2, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PlaceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { joinPlace, leavePlace, on, off } = useSocket();

  const [place, setPlace] = useState(null);
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api.get(`/places/${id}`)
      .then((res) => { setPlace(res.data.place); setQueue(res.data.queue); })
      .finally(() => setLoading(false));

    joinPlace(id);
    return () => leavePlace(id);
  }, [id]);

  useEffect(() => {
    const handler = (data) => {
      if (data.placeId === id) {
        setQueue((prev) => ({ ...prev, ...data }));
      }
    };
    on('queue_update', handler);
    return () => off('queue_update', handler);
  }, [id, on, off]);

  const bookToken = async () => {
    setBooking(true);
    try {
      const res = await api.post('/tokens/book', { placeId: id });
      toast.success(`Token #${res.data.token.tokenNumber} booked! Est. wait: ${formatWaitTime(res.data.token.estimatedWaitTime)}`);
      navigate(`/tokens/${res.data.token._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    </Layout>
  );

  if (!place) return (
    <Layout>
      <div className="card text-center py-12">
        <p className="text-surface-500">Place not found</p>
      </div>
    </Layout>
  );

  const waitingCount = queue ? Math.max(0, queue.totalTokens - queue.currentToken) : 0;
  const estimatedWait = waitingCount * (place.avgServiceTime || 5);

  return (
    <Layout>
      <div className="space-y-5 pb-20 md:pb-0 animate-fade-in">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-800">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        {/* Header */}
        <div className="card">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-surface-50 rounded-2xl flex items-center justify-center text-3xl">
              {placeTypeIcon(place.type)}
            </div>
            <div className="flex-1">
              <h1 className="font-display text-xl font-bold text-surface-900">{place.name}</h1>
              <p className="text-sm text-surface-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5" />{place.address}
              </p>
              {place.phone && (
                <p className="text-sm text-surface-500 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3.5 h-3.5" />{place.phone}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Live Queue Status */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-surface-800">Live Queue Status</h2>
            {queue && <span className={`badge-${queue.status}`}>{queue.status}</span>}
          </div>

          {queue ? (
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-brand-50 rounded-2xl p-4">
                <div className="token-display text-3xl font-bold text-brand-600">{String(queue.currentToken).padStart(3, '0')}</div>
                <div className="text-xs text-surface-500 mt-1">Now Serving</div>
              </div>
              <div className="bg-surface-50 rounded-2xl p-4">
                <div className="token-display text-3xl font-bold text-surface-700">{waitingCount}</div>
                <div className="text-xs text-surface-500 mt-1 flex items-center justify-center gap-1">
                  <Users className="w-3 h-3" /> Waiting
                </div>
              </div>
              <div className="bg-amber-50 rounded-2xl p-4">
                <div className="text-2xl font-bold text-amber-600">{formatWaitTime(estimatedWait)}</div>
                <div className="text-xs text-surface-500 mt-1 flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> Est. Wait
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-surface-400">
              <p>No queue data for today yet</p>
            </div>
          )}

          {queue?.announcement && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
              📢 {queue.announcement}
            </div>
          )}
        </div>

        {/* Book Token */}
        <button
          onClick={bookToken}
          disabled={booking || queue?.status === 'closed'}
          className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2">
          {booking
            ? <><Loader2 className="w-5 h-5 animate-spin" /> Booking…</>
            : queue?.status === 'closed'
              ? '🔒 Queue Closed'
              : <><Ticket className="w-5 h-5" /> Book Digital Token</>
          }
        </button>

        {place.openHours && (
          <p className="text-center text-xs text-surface-400">
            Open: {place.openHours.open} – {place.openHours.close}
          </p>
        )}
      </div>
    </Layout>
  );
}
