import React, { useEffect, useState } from 'react';
import App from './App';

type User = { id: number; name: string; email: string; role: 'admin' | 'user' };
const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const TOKEN_KEY = 'eno_auth_token';
const passwordRules = [
  { label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { label: 'One uppercase letter (A-Z)', test: (value: string) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter (a-z)', test: (value: string) => /[a-z]/.test(value) },
  { label: 'One number (0-9)', test: (value: string) => /\d/.test(value) },
  { label: 'One special character (!@#$ etc.)', test: (value: string) => /[^A-Za-z0-9\s]/.test(value) },
  { label: 'No spaces; maximum 128 characters', test: (value: string) => value.length <= 128 && !/\s/.test(value) },
];

export default function AuthGate() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setChecking(false); return; }
    fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async r => { if (!r.ok) throw new Error('Session expired'); return r.json(); })
      .then(data => setUser(data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setChecking(false));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (mode === 'register' && passwordRules.some(rule => !rule.test(password))) {
      setError('Password does not meet all the requirements below.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${API}/auth/${mode}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'register' ? { name, email, password } : { email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Authentication failed');
      localStorage.setItem(TOKEN_KEY, data.access_token);
      setUser(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to the server');
    } finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null); setPassword(''); setMode('login');
  }

  if (checking) return <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-600">Checking session…</div>;

  if (!user) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-7 text-center"><div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-600 text-xl font-bold text-white">EN</div><h1 className="text-2xl font-bold text-slate-900">Multi-Sensor E-Nose</h1><p className="mt-1 text-sm text-slate-500">{mode === 'login' ? 'Sign in to access your dashboard' : 'Create an account to get started'}</p></div>
        {mode === 'register' && <label className="mb-4 block text-sm font-medium text-slate-700">Full name<input required minLength={2} value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600" /></label>}
        <label className="mb-4 block text-sm font-medium text-slate-700">Email<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600" /></label>
        <label className="mb-3 block text-sm font-medium text-slate-700">Password<input required minLength={mode === 'register' ? 8 : 1} maxLength={128} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600" />{mode === 'register' && <ul className="mt-2 space-y-1 text-xs">{passwordRules.map(rule => <li key={rule.label} className={rule.test(password) ? 'text-emerald-700' : 'text-slate-500'}>{rule.test(password) ? '✓' : '•'} {rule.label}</li>)}</ul>}</label>
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">{busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}</button>
        <p className="mt-5 text-center text-sm text-slate-600">{mode === 'login' ? "Don't have an account?" : 'Already registered?'} <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="font-semibold text-emerald-700 hover:underline">{mode === 'login' ? 'Register' : 'Login'}</button></p>
      </form>
    </div>
  );

  return <><div className="fixed right-4 top-3 z-[120] flex items-center gap-3 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-md backdrop-blur"><span className="hidden text-right sm:block"><span className="block text-xs font-semibold text-slate-800">{user.name}</span><span className="block text-[10px] uppercase tracking-wide text-emerald-700">{user.role}</span></span><button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Logout</button></div><App /></>;
}
