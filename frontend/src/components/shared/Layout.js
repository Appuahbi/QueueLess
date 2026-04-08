import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard, MapPin, Ticket, User, LogOut,
  Menu, X, Shield, Wifi, WifiOff,
} from 'lucide-react';
import { useSocket } from '../../contexts/SocketContext';

const navItems = [
  { path: '/',        icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/places',  icon: MapPin,          label: 'Find Places' },
  { path: '/tokens',  icon: Ticket,          label: 'My Tokens' },
  { path: '/profile', icon: User,            label: 'Profile' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-surface-50 flex">
      {/* Sidebar – desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-surface-100 fixed h-full z-20">
        {/* Logo */}
        <div className="p-6 border-b border-surface-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-700 text-xl text-surface-900 tracking-tight">QueueLess</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path;
            return (
              <Link key={path} to={path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150
                  ${active ? 'bg-brand-50 text-brand-700' : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'}`}>
                <Icon className={`w-5 h-5 ${active ? 'text-brand-600' : ''}`} />
                {label}
              </Link>
            );
          })}
          {user?.role === 'admin' && (
            <Link to="/admin"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150
                ${location.pathname.startsWith('/admin') ? 'bg-brand-50 text-brand-700' : 'text-surface-600 hover:bg-surface-50'}`}>
              <Shield className="w-5 h-5" />
              Admin Panel
            </Link>
          )}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-surface-100">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 font-semibold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-surface-900 truncate">{user?.name}</p>
              <p className="text-xs text-surface-400 truncate">{user?.email}</p>
            </div>
            <div title={connected ? 'Live' : 'Offline'}>
              {connected ? <Wifi className="w-4 h-4 text-green-500" /> : <WifiOff className="w-4 h-4 text-surface-300" />}
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-surface-100 flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
            <Ticket className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-semibold text-lg">QueueLess</span>
        </div>
        <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg hover:bg-surface-100">
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside className="absolute right-0 top-0 bottom-0 w-72 bg-white shadow-xl p-6 animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <span className="font-display font-semibold text-lg">Menu</span>
              <button onClick={() => setMobileOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <nav className="space-y-1">
              {navItems.map(({ path, icon: Icon, label }) => (
                <Link key={path} to={path} onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                    ${location.pathname === path ? 'bg-brand-50 text-brand-700' : 'text-surface-600'}`}>
                  <Icon className="w-5 h-5" />{label}
                </Link>
              ))}
              {user?.role === 'admin' && (
                <Link to="/admin" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-surface-600">
                  <Shield className="w-5 h-5" /> Admin Panel
                </Link>
              )}
            </nav>
            <button onClick={handleLogout}
              className="mt-6 w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 md:ml-64 pt-14 md:pt-0">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-surface-100 z-20 flex">
        {navItems.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path} className="flex-1 flex flex-col items-center py-2 gap-0.5">
              <Icon className={`w-5 h-5 ${active ? 'text-brand-600' : 'text-surface-400'}`} />
              <span className={`text-[10px] ${active ? 'text-brand-600 font-semibold' : 'text-surface-400'}`}>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
