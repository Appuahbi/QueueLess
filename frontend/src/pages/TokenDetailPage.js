import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import { useSocket } from '../contexts/SocketContext';
import api from '../utils/api';
import { formatWaitTime } from '../utils/helpers';
import { Clock, MapPin, Loader2, ChevronLeft, QrCode, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const StatusBadge = ({ status }) => {
  const config = {
    waiting:   { bg: 'bg-amber-100',  text: 'text-amber-800',  label: '⏳ Waiting' },
    called:    { bg: 'bg-blue-100',   text: 'text-blue-800',   label: '📢 Called!' },
    serving:   { bg: 'bg-brand-100',  text: 'text-brand-800',  label: '✅ Being Served' },
    completed: { bg: 'bg-green-100',  text: 'text-green-800',  label: '✔ Completed' },
    cancelled: { bg: 'bg-surface-100',text: 'text-surface-600',label: '✕ Cancelled' },
  };
  const c = config[status] || config.waiting;
  return <span className={`${c.bg} ${c.text} px-3 py-1 rounded-full font-semibold text-sm`}>{c.label}</span>;
};

export default function TokenDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { joinPlace, leavePlace, on, off } = useSocket();

  const [tokenData, setTokenData] = useState(null);
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);

  useEffect(() => {
    api.get(`/tokens/${id}`)
      .then((res) => {
        setTokenData(res.data);
        setQueue(res.data.queue);
        joinPlace(res.data.token.placeId._id);
      })
      .finally(() => setLoading(false));
    return () => leavePlace(tokenData?.token?.placeId?._id);
  }, [id]);

  useEffect(() => {
    const handler = (data) => {
      if (data.placeId === tokenData?.token?.placeId?._id) {
        setQueue((prev) => ({ ...prev, ...data }));
      }
    };
    on('queue_update', handler);
    return () => off('queue_update', handler);
  }, [on, off, tokenData]);

  useEffect(() => {
    const handler = ({ tokenId, status }) => {
      if (tokenId === id || tokenId === tokenData?.token?._id) {
        setTokenData((prev) => ({ ...prev, token: { ...prev.token, status } }));
        if (status === 'called') toast.success('🔔 Your turn! Head to the counter now.', { duration: 8000 });
      }
    };
    on('token_status_update', handler);
    return () => off('token_status_update', handler);
  }, [id, on, off, tokenData]);

  const cancel = async () => {
    if (!window.confirm('Cancel this token?')) return;
    setCancelling(true);
    try {
      await api.delete(`/tokens/${id}`);
      toast.success('Token cancelled');
      navigate('/tokens');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally { setCancelling(false); }
  };

  const checkIn = async () => {
    setCheckingIn(true);
    try {
      await api.post(`/tokens/${id}/checkin`);
      toast.success('Checked in successfully!');
      setTokenData((prev) => ({ ...prev, token: { ...prev.token, checkedIn: true } }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally { setCheckingIn(false); }
  };

  if (loading) return (
    <Layout><div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-brand-500" /></div></Layout>
  );

  if (!tokenData) return (
    <Layout><div className="card text-center py-12"><p className="text-surface-500">Token not found</p></div></Layout>
  );

  const { token } = tokenData;
  const currentToken = queue?.currentToken || 0;
  const waitingAhead = Math.max(0, token.tokenNumber - currentToken - 1);
  const estimatedWait = waitingAhead * (token.placeId?.avgServiceTime || 5);
  const isActive = ['waiting', 'called', 'serving'].includes(token.status);

  return (
    <Layout>
      <div className="space-y-5 pb-20 md:pb-0 animate-bounce-in">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-800">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        {/* Main token card */}
        <div className="card text-center py-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-400 to-brand-600" />
          <p className="text-surface-500 text-sm mb-2">{token.placeId?.name}</p>
          <div className="token-display text-7xl font-bold text-brand-600 mb-3">
            {String(token.tokenNumber).padStart(3, '0')}
          </div>
          <p className="text-surface-400 text-sm mb-4">{new Date(token.createdAt).toLocaleDateString()}</p>
          <StatusBadge status={token.status} />

          {token.status === 'called' && (
            <div className="mt-4 p-3 bg-blue-50 rounded-xl animate-pulse-slow">
              <p className="text-blue-800 font-semibold">🎉 Your turn! Please proceed to the counter.</p>
            </div>
          )}
        </div>

        {/* Queue progress */}
        {isActive && (
          <div className="card">
            <h2 className="font-display font-semibold text-surface-800 mb-4">Queue Progress</h2>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="token-display text-2xl font-bold text-surface-700">{String(currentToken).padStart(3, '0')}</div>
                <div className="text-xs text-surface-400 mt-1">Now Serving</div>
              </div>
              <div>
                <div className="token-display text-2xl font-bold text-amber-600">{waitingAhead}</div>
                <div className="text-xs text-surface-400 mt-1">Ahead of You</div>
              </div>
              <div>
                <div className="text-xl font-bold text-brand-600">{formatWaitTime(estimatedWait)}</div>
                <div className="text-xs text-surface-400 mt-1 flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> Est. Wait
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-surface-400 mb-1">
                <span>Token #1</span>
                <span>Your token #{token.tokenNumber}</span>
              </div>
              <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(100, (currentToken / Math.max(token.tokenNumber, 1)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* QR Code */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-surface-800">QR Check-In</h3>
              <p className="text-xs text-surface-500 mt-0.5">Show this at the counter</p>
            </div>
            <button onClick={() => setShowQR(true)} className="btn-secondary text-sm flex items-center gap-1.5">
              <QrCode className="w-4 h-4" /> View QR
            </button>
          </div>
          {token.checkedIn && (
            <div className="mt-3 flex items-center gap-2 text-green-600 text-sm">
              <CheckCircle className="w-4 h-4" /> Checked in at {new Date(token.checkedInAt).toLocaleTimeString()}
            </div>
          )}
        </div>

        {/* Actions */}
        {isActive && (
          <div className="flex gap-3">
            {!token.checkedIn && (
              <button onClick={checkIn} disabled={checkingIn} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {checkingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                Check In
              </button>
            )}
            <button onClick={cancel} disabled={cancelling}
              className="btn-danger flex-1 flex items-center justify-center gap-2">
              {cancelling ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
              Cancel Token
            </button>
          </div>
        )}

        {/* Place info */}
        <div className="card">
          <p className="font-semibold text-surface-800">{token.placeId?.name}</p>
          <p className="text-sm text-surface-500 flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5" />{token.placeId?.address}
          </p>
        </div>
      </div>

      {/* QR Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowQR(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-xs w-full text-center animate-bounce-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-semibold">Your QR Code</h3>
              <button onClick={() => setShowQR(false)}><X className="w-5 h-5" /></button>
            </div>
            {token.qrCode ? (
              <img src={token.qrCode} alt="QR Code" className="w-48 h-48 mx-auto rounded-xl" />
            ) : (
              <div className="w-48 h-48 mx-auto bg-surface-100 rounded-xl flex items-center justify-center">
                <QrCode className="w-16 h-16 text-surface-300" />
              </div>
            )}
            <p className="text-sm text-surface-500 mt-4">Token #{String(token.tokenNumber).padStart(3, '0')}</p>
            <p className="text-xs text-surface-400 mt-1">{token.placeId?.name}</p>
          </div>
        </div>
      )}
    </Layout>
  );
}
