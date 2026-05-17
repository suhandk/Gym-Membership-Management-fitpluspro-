import { ArrowRight, BarChart3, Dumbbell, ShieldCheck, Sparkles, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';

const highlights = [
  { icon: UsersRound, label: 'Member CRM', text: 'Profiles, plans, renewals, BMI, trainer assignment.' },
  { icon: BarChart3, label: 'Live Analytics', text: 'Revenue, attendance, status, and membership dashboards.' },
  { icon: ShieldCheck, label: 'Admin Security', text: 'JWT authentication, hashed passwords, protected APIs.' }
];

const Landing = () => (
  <div className="min-h-screen">
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6">
      <Link to="/" className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyanGlow to-aura">
          <Dumbbell size={22} />
        </div>
        <div>
          <p className="text-lg font-extrabold">FitPulse Pro</p>
          <p className="text-xs text-slate-400">Gym DBMS Suite</p>
        </div>
      </Link>
      <div className="flex items-center gap-2">
        <Link className="btn-ghost" to="/signin">Sign in</Link>
        <Link className="btn-primary" to="/signup">Create admin</Link>
      </div>
    </nav>

    <main className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
      <section>
        <div className="inline-flex items-center gap-2 rounded-full border border-cyanGlow/30 bg-cyanGlow/10 px-3 py-1 text-sm text-cyan-100">
          <Sparkles size={16} /> Premium gym management dashboard
        </div>
        <h1 className="mt-6 max-w-3xl text-5xl font-extrabold leading-tight md:text-7xl">
          Gym Membership Management System
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
          A commercial-grade admin platform for managing members, attendance, payments, trainers, renewals, and analytics with MongoDB-backed data.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="btn-primary px-5 py-3" to="/signup">
            Create admin account <ArrowRight size={18} />
          </Link>
          <Link className="btn-ghost px-5 py-3" to="/signin">Admin sign in</Link>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <Icon className="text-cyan-200" size={22} />
                <h2 className="mt-4 font-bold">{item.label}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="glass overflow-hidden rounded-3xl">
        <div className="relative min-h-[560px] bg-[url('https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1100&q=80')] bg-cover bg-center">
          <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="grid gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur md:grid-cols-3">
              <div>
                <p className="text-3xl font-extrabold">100+</p>
                <p className="text-xs text-slate-400">Seed members</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold">6</p>
                <p className="text-xs text-slate-400">Core modules</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold">JWT</p>
                <p className="text-xs text-slate-400">Secure access</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
);

export default Landing;
