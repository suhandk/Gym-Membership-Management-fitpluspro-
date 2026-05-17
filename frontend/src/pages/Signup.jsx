import { ArrowRight, Dumbbell, ShieldPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Signup = () => {
  const [form, setForm] = useState({
    gymName: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register({
        gymName: form.gymName,
        ownerName: form.ownerName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        username: form.username,
        password: form.password
      });
      navigate('/dashboard');
    } catch (err) {
      const apiMessage = err.response?.data?.errors?.map((item) => item.message).join(', ');
      setError(apiMessage || err.response?.data?.message || 'Unable to create admin account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60 shadow-2xl md:grid-cols-[0.95fr_1.05fr]">
        <section className="glass p-8">
          <Link to="/" className="mb-8 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyanGlow to-aura">
              <Dumbbell size={22} />
            </div>
            <div>
              <p className="text-lg font-extrabold">FitPulse Pro</p>
              <p className="text-xs text-slate-400">Create admin access</p>
            </div>
          </Link>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-sm text-violet-100">
            <ShieldPlus size={16} /> Admin sign up
          </div>
          <h1 className="text-3xl font-extrabold">Create your admin account</h1>
          <p className="mt-2 text-sm text-slate-400">New accounts are stored in MongoDB with bcrypt password hashing.</p>
          <form className="mt-8 space-y-5" onSubmit={submit}>
            <div>
              <label className="label">Gym Name</label>
              <input className="input mt-2" value={form.gymName} onChange={(e) => setForm({ ...form, gymName: e.target.value })} required />
            </div>
            <div>
              <label className="label">Owner Name</label>
              <input className="input mt-2" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} required />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Gym Email</label>
                <input className="input mt-2" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <label className="label">Gym Phone</label>
                <input className="input mt-2" pattern="[6-9][0-9]{9}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="label">Gym Address</label>
              <textarea className="input mt-2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
            </div>
            <div>
              <label className="label">Username</label>
              <input className="input mt-2" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input mt-2" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input className="input mt-2" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
            </div>
            {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p>}
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'} <ArrowRight size={16} />
            </button>
          </form>
          <p className="mt-5 text-sm text-slate-400">
            Already have an account? <Link className="font-semibold text-cyan-200" to="/signin">Sign in</Link>
          </p>
        </section>
        <section className="relative min-h-[560px] bg-[url('https://images.unsplash.com/photo-1571019613914-85f342c6a11e?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center">
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-ink/60 to-aura/30" />
          <div className="relative flex h-full items-end p-8">
            <p className="max-w-lg text-4xl font-extrabold leading-tight md:text-5xl">Bring membership, payments, trainers, and analytics under one secure admin console.</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Signup;
