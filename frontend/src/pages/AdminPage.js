import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import api from '../utils/api';
import { placeTypeIcon, placeTypeLabel } from '../utils/helpers';
import { Plus, ChevronRight, MapPin, Loader2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'hospital', address: '', lat: '', lng: '', phone: '', avgServiceTime: 5 });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/places')
      .then((res) => setPlaces(res.data.places))
      .finally(() => setLoading(false));
  }, []);

  const addPlace = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/places', form);
      setPlaces([...places, res.data.place]);
      setShowAdd(false);
      setForm({ name: '', type: 'hospital', address: '', lat: '', lng: '', phone: '', avgServiceTime: 5 });
      toast.success('Place added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSaving(false); }
  };

  return (
    <Layout>
      <div className="space-y-5 pb-20 md:pb-0 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-surface-900 flex items-center gap-2">
              <Shield className="w-6 h-6 text-brand-600" /> Admin Panel
            </h1>
            <p className="text-surface-500 text-sm mt-1">Manage your service locations</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" /> Add Place
          </button>
        </div>

        {/* Add Place Form */}
        {showAdd && (
          <form onSubmit={addPlace} className="card border-brand-200 border-2 space-y-3 animate-slide-up">
            <h3 className="font-display font-semibold text-surface-800">New Service Location</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-surface-600 mb-1">Place Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="City Hospital" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-surface-600 mb-1">Type *</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                  {['hospital', 'bank', 'government', 'other'].map((t) => (
                    <option key={t} value={t}>{placeTypeIcon(t)} {placeTypeLabel(t)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-surface-600 mb-1">Avg Service (min)</label>
                <input type="number" value={form.avgServiceTime} onChange={(e) => setForm({ ...form, avgServiceTime: parseInt(e.target.value) })}
                  className="input-field" min="1" max="60" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-surface-600 mb-1">Address *</label>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" placeholder="123 Main St, City" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-surface-600 mb-1">Latitude *</label>
                <input type="number" step="any" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} className="input-field" placeholder="30.9010" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-surface-600 mb-1">Longitude *</label>
                <input type="number" step="any" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} className="input-field" placeholder="75.8573" required />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-surface-600 mb-1">Phone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="+91 98765 43210" />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add Place
              </button>
              <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        )}

        {/* Places List */}
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-brand-500" /></div>
        ) : places.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-4xl mb-3">🏛️</div>
            <p className="font-semibold text-surface-700">No places yet</p>
            <p className="text-sm text-surface-400 mt-1">Add your first service location</p>
          </div>
        ) : (
          <div className="space-y-3">
            {places.map((place) => (
              <button key={place._id} onClick={() => navigate(`/admin/queue/${place._id}`)}
                className="w-full card hover:shadow-md transition-all text-left hover:-translate-y-0.5">
                <div className="flex items-center gap-4">
                  <div className="text-2xl">{placeTypeIcon(place.type)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-surface-900">{place.name}</p>
                    <p className="text-xs text-surface-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3" />{place.address}
                    </p>
                    <p className="text-xs text-surface-400 mt-0.5">Avg service: {place.avgServiceTime} min/token</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-brand-600 font-medium bg-brand-50 px-2 py-1 rounded-lg">Manage Queue</span>
                    <ChevronRight className="w-4 h-4 text-surface-300" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
