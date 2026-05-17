import { ArrowRight, Dumbbell, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Login = () => {
  const [form, setForm] = useState({
    gym_id: localStorage.getItem('last_gym_id') || 'gym001',
    username: 'admin',
    password: 'Admin@12345'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.gym_id, form.username, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60 shadow-2xl md:grid-cols-[1.1fr_0.9fr]">
        <section className="relative min-h-[520px] bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center">
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-ink/60 to-aura/30" />
          <div className="relative flex h-full flex-col justify-between p-8">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-cyanGlow to-aura">
                <Dumbbell />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold">FitPulse Pro</h1>
                <p className="text-sm text-slate-300">Commercial gym operations dashboard</p>
              </div>
            </div>
            <div>
              <p className="max-w-lg text-4xl font-extrabold leading-tight md:text-5xl">Memberships, revenue, trainers, and live attendance in one polished DBMS.</p>
              <div className="mt-8 grid gap-3 text-sm text-slate-200 sm:grid-cols-2">
                <span className="rounded-lg border border-white/10 bg-white/10 p-3">JWT protected admin access</span>
                <span className="rounded-lg border border-white/10 bg-white/10 p-3">MongoDB-backed analytics</span>
              </div>
            </div>
          </div>
        </section>
        <section className="glass p-8">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-cyanGlow/30 bg-cyanGlow/10 px-3 py-1 text-sm text-cyan-100">
            <ShieldCheck size={16} /> Secure admin login
          </div>
          <h2 className="text-3xl font-extrabold">Admin sign in</h2>
          <p className="mt-2 text-sm text-slate-400">Use the Gym ID shown in your dashboard sidebar after account creation.</p>
          <form className="mt-8 space-y-5" onSubmit={submit}>
            <div>
              <label className="label">Gym ID</label>
              <input className="input mt-2" value={form.gym_id} onChange={(e) => setForm({ ...form, gym_id: e.target.value })} />
            </div>
            <div>
              <label className="label">Username</label>
              <input className="input mt-2" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input mt-2" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p>}
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Enter dashboard'} <ArrowRight size={16} />
            </button>
          </form>
          <p className="mt-5 text-sm text-slate-400">
            Need an admin account? <Link className="font-semibold text-cyan-200" to="/signup">Create one</Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;
