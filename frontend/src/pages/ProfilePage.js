import React, { useState } from 'react';
import Layout from '../components/shared/Layout';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { User, Globe, Bell, Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { code: 'en', label: '🇬🇧 English' },
  { code: 'hi', label: '🇮🇳 हिंदी' },
  { code: 'pa', label: '🇮🇳 ਪੰਜਾਬੀ' },
];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    language: user?.language || 'en',
    notifications: user?.notifications || { email: true, push: true },
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toggleNotif = (key) => setForm({ ...form, notifications: { ...form.notifications, [key]: !form.notifications[key] } });

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  return (
    <Layout>
      <div className="space-y-5 pb-20 md:pb-0 animate-fade-in">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Profile</h1>
          <p className="text-surface-500 text-sm mt-1">Manage your account settings</p>
        </div>

        {/* Avatar */}
        <div className="card flex items-center gap-4">
          <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center text-brand-700 font-bold text-2xl">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-surface-900">{user?.name}</p>
            <p className="text-sm text-surface-500">{user?.email}</p>
            <span className={`badge mt-1 ${user?.role === 'admin' ? 'bg-brand-100 text-brand-700' : 'bg-surface-100 text-surface-600'}`}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* Personal Info */}
        <div className="card space-y-4">
          <h2 className="font-display font-semibold text-surface-800 flex items-center gap-2">
            <User className="w-4 h-4" /> Personal Info
          </h2>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" className="input-field" />
          </div>
        </div>

        {/* Language */}
        <div className="card space-y-3">
          <h2 className="font-display font-semibold text-surface-800 flex items-center gap-2">
            <Globe className="w-4 h-4" /> Language
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((l) => (
              <button key={l.code} onClick={() => setForm({ ...form, language: l.code })}
                className={`p-3 rounded-xl text-sm font-medium border transition-all
                  ${form.language === l.code ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-surface-200 text-surface-600 hover:border-brand-200'}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="card space-y-3">
          <h2 className="font-display font-semibold text-surface-800 flex items-center gap-2">
            <Bell className="w-4 h-4" /> Notifications
          </h2>
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive token updates via email' },
            { key: 'push',  label: 'Push Notifications',  desc: 'In-app alerts when your turn is near' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-surface-800">{label}</p>
                <p className="text-xs text-surface-500">{desc}</p>
              </div>
              <button onClick={() => toggleNotif(key)}
                className={`w-12 h-6 rounded-full transition-all relative ${form.notifications[key] ? 'bg-brand-600' : 'bg-surface-200'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${form.notifications[key] ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          ))}
        </div>

        <button onClick={save} disabled={saving} className="btn-primary w-full flex items-center justify-center gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>
    </Layout>
  );
}
