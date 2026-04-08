import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import { useSocket } from '../contexts/SocketContext';
import api from '../utils/api';
import {
  ChevronLeft, Loader2, SkipForward, Pause, Play,
  RotateCcw, Users, CheckCircle, XCircle, Clock, Megaphone
} from 'lucide-react';
import toast from 'react-hot-toast';

const StatCard = ({ label, value, color }) => (
  <div className={`rounded-2xl p-4 text-center ${color}`}>
    <div className="token-display text-3xl font-bold">{value}</div>
    <div className="text-xs mt-1 opacity-70">{label}</div>
  </div>
);

export default function AdminQueuePage() {
  const { placeId } = useParams();
  const navigate = useNavigate();
  const { joinPlace, leavePlace, on, off } = useSocket();

  const [place, setPlace] = useState(null);
  const [queue, setQueue] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [callingNext, setCallingNext] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [showAnnounce, setShowAnnounce] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await api.get(`/admin/queue/${placeId}`);
      setPlace(res.data.place);
      setQueue(res.data.queue);
      setTokens(res.data.tokens);
      setStats(res.data.stats);
      setAnnouncement(res.data.queue?.announcement || '');
    } catch (err) {
      toast.error('Failed to load queue data');
    } finally {
      setLoading(false);
    }
  }, [placeId]);

  useEffect(() => {
    loadData();
    joinPlace(placeId);
    return () => leavePlace(placeId);
  }, [placeId, loadData]);

  // Refresh on socket events
  useEffect(() => {
    const handler = () => loadData();
    on('queue_update', handler);
    return () => off('queue_update', handler);
  }, [on, off, loadData]);

  const callNext = async () => {
    setCallingNext(true);
    try {
      const res = await api.post(`/admin/queue/${placeId}/next`, { placeName: place?.name });
      setQueue(res.data.queue);
      const called = res.data.calledToken;
      if (called) {
        toast.success(`📢 Called Token #${String(called.tokenNumber).padStart(3, '0')}`);
      } else {
        toast('No more waiting tokens', { icon: 'ℹ️' });
      }
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to call next');
    } finally {
      setCallingNext(false);
    }
  };

  const updateQueueStatus = async (status) => {
    try {
      const res = await api.put(`/admin/queue/${placeId}/settings`, { status });
      setQueue(res.data.queue);
      toast.success(`Queue ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const saveAnnouncement = async () => {
    try {
      await api.put(`/admin/queue/${placeId}/settings`, { announcement });
      toast.success('Announcement updated');
      setShowAnnounce(false);
    } catch {
      toast.error('Failed to update announcement');
    }
  };

  const resetQueue = async () => {
    if (!window.confirm('Reset the entire queue? All waiting tokens will be cancelled.')) return;
    try {
      await api.post(`/admin/queue/${placeId}/reset`);
      toast.success('Queue reset');
      loadData();
    } catch {
      toast.error('Reset failed');
    }
  };

  const updateTokenStatus = async (tokenId, status) => {
    try {
      await api.put(`/admin/token/${tokenId}`, { status });
      toast.success(`Token marked as ${status}`);
      loadData();
    } catch {
      toast.error('Failed to update token');
    }
  };

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    </Layout>
  );

  const waitingTokens  = tokens.filter((t) => t.status === 'waiting');
  const calledTokens   = tokens.filter((t) => ['called', 'serving'].includes(t.status));
  const doneTokens     = tokens.filter((t) => ['completed', 'cancelled', 'noshow'].includes(t.status));

  return (
    <Layout>
      <div className="space-y-5 pb-20 md:pb-0 animate-fade-in">
        {/* Header */}
        <div>
          <button onClick={() => navigate('/admin')} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-800 mb-3">
            <ChevronLeft className="w-4 h-4" /> Back to Admin
          </button>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-surface-900">{place?.name}</h1>
              <p className="text-surface-500 text-sm mt-0.5">{place?.address}</p>
            </div>
            {queue && (
              <span className={`badge-${queue.status} text-sm px-3 py-1`}>{queue.status}</span>
            )}
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          <StatCard label="Waiting"   value={stats.waiting   ?? 0} color="bg-amber-50 text-amber-700" />
          <StatCard label="Called"    value={stats.called    ?? 0} color="bg-blue-50 text-blue-700" />
          <StatCard label="Completed" value={stats.completed ?? 0} color="bg-green-50 text-green-700" />
          <StatCard label="Cancelled" value={stats.cancelled ?? 0} color="bg-surface-100 text-surface-500" />
          <StatCard label="Total"     value={stats.total     ?? 0} color="bg-brand-50 text-brand-700" />
        </div>

        {/* Big display + controls */}
        <div className="card">
          <div className="text-center mb-6">
            <p className="text-surface-400 text-sm mb-1">Now Serving</p>
            <div className="token-display text-8xl font-bold text-brand-600">
              {String(queue?.currentToken || 0).padStart(3, '0')}
            </div>
            <p className="text-surface-400 text-sm mt-2">
              {queue?.counterLabel || 'Counter 1'}
            </p>
          </div>

          {/* Primary action */}
          <button
            onClick={callNext}
            disabled={callingNext || queue?.status !== 'open'}
            className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2 mb-4">
            {callingNext
              ? <><Loader2 className="w-5 h-5 animate-spin" /> Calling…</>
              : <><SkipForward className="w-5 h-5" /> Call Next Token</>
            }
          </button>

          {/* Secondary controls */}
          <div className="flex gap-2 flex-wrap">
            {queue?.status === 'open' ? (
              <button onClick={() => updateQueueStatus('paused')}
                className="btn-secondary flex items-center gap-1.5 text-sm flex-1">
                <Pause className="w-4 h-4" /> Pause Queue
              </button>
            ) : queue?.status === 'paused' ? (
              <button onClick={() => updateQueueStatus('open')}
                className="btn-primary flex items-center gap-1.5 text-sm flex-1">
                <Play className="w-4 h-4" /> Resume Queue
              </button>
            ) : (
              <button onClick={() => updateQueueStatus('open')}
                className="btn-primary flex items-center gap-1.5 text-sm flex-1">
                <Play className="w-4 h-4" /> Open Queue
              </button>
            )}
            {queue?.status !== 'closed' && (
              <button onClick={() => updateQueueStatus('closed')}
                className="btn-secondary flex items-center gap-1.5 text-sm">
                <XCircle className="w-4 h-4" /> Close
              </button>
            )}
            <button onClick={() => setShowAnnounce(!showAnnounce)}
              className="btn-secondary flex items-center gap-1.5 text-sm">
              <Megaphone className="w-4 h-4" /> Announce
            </button>
            <button onClick={resetQueue}
              className="btn-danger flex items-center gap-1.5 text-sm">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>

        {/* Announcement input */}
        {showAnnounce && (
          <div className="card border-amber-200 border animate-slide-up space-y-3">
            <h3 className="font-semibold text-surface-800 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-500" /> Announcement
            </h3>
            <textarea
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder="e.g. Counter 2 is now open. Tokens 50–100 please proceed."
              className="input-field resize-none h-20"
            />
            <div className="flex gap-2">
              <button onClick={saveAnnouncement} className="btn-primary text-sm">Save Announcement</button>
              <button onClick={() => setShowAnnounce(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </div>
        )}

        {/* Active tokens */}
        {calledTokens.length > 0 && (
          <section>
            <h2 className="font-display font-semibold text-surface-800 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" /> At Counter ({calledTokens.length})
            </h2>
            <div className="space-y-2">
              {calledTokens.map((token) => (
                <div key={token._id} className="card border-l-4 border-l-blue-400">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="token-display text-2xl font-bold text-blue-600">
                        #{String(token.tokenNumber).padStart(3, '0')}
                      </div>
                      <div>
                        <p className="font-semibold text-surface-800">{token.userId?.name}</p>
                        <p className="text-xs text-surface-500">{token.userId?.phone || token.userId?.email}</p>
                        <span className={`badge-${token.status} mt-1`}>{token.status}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => updateTokenStatus(token._id, 'completed')}
                        className="p-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-colors" title="Mark Completed">
                        <CheckCircle className="w-5 h-5" />
                      </button>
                      <button onClick={() => updateTokenStatus(token._id, 'noshow')}
                        className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors" title="No Show">
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Waiting tokens */}
        <section>
          <h2 className="font-display font-semibold text-surface-800 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" /> Waiting ({waitingTokens.length})
          </h2>
          {waitingTokens.length === 0 ? (
            <div className="card text-center py-8 text-surface-400">
              <p>No one waiting right now</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {waitingTokens.map((token, idx) => (
                <div key={token._id} className="card py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="token-display text-xl font-bold text-surface-600">
                        #{String(token.tokenNumber).padStart(3, '0')}
                      </div>
                      <div>
                        <p className="font-medium text-surface-800">{token.userId?.name}</p>
                        <p className="text-xs text-surface-400">{token.userId?.phone || token.userId?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {token.checkedIn && (
                        <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full font-medium">Checked In</span>
                      )}
                      <span className="text-xs text-surface-400">#{idx + 1} in line</span>
                      <button onClick={() => updateTokenStatus(token._id, 'cancelled')}
                        className="p-1.5 rounded-lg bg-surface-50 hover:bg-red-50 text-surface-400 hover:text-red-500 transition-colors">
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Done tokens (collapsed) */}
        {doneTokens.length > 0 && (
          <details className="card">
            <summary className="font-semibold text-surface-600 cursor-pointer flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Completed / Cancelled ({doneTokens.length})
            </summary>
            <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
              {doneTokens.map((token) => (
                <div key={token._id} className="flex items-center justify-between py-2 border-t border-surface-50">
                  <div className="flex items-center gap-3">
                    <span className="token-display font-bold text-surface-400">#{String(token.tokenNumber).padStart(3, '0')}</span>
                    <span className="text-sm text-surface-600">{token.userId?.name}</span>
                  </div>
                  <span className={`badge-${token.status}`}>{token.status}</span>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>
    </Layout>
  );
}
