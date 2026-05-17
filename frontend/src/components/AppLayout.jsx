import { Activity, CreditCard, Dumbbell, LayoutDashboard, LogOut, Menu, UserRoundCog, Users, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/attendance', label: 'Attendance', icon: Activity },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/trainers', label: 'Trainers', icon: UserRoundCog }
];

const AppLayout = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebar = (
    <aside className="glass fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 p-5 lg:static lg:translate-x-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyanGlow to-aura">
            <Dumbbell size={23} />
          </div>
          <div>
            <p className="text-lg font-extrabold">FitPulse Pro</p>
            <p className="text-xs text-slate-400">Gym DBMS Suite</p>
          </div>
        </div>
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation">
          <X />
        </button>
      </div>
      <nav className="mt-8 space-y-2">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  isActive ? 'bg-white/10 text-white shadow-glow' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="text-sm font-semibold">{user?.username}</p>
        <p className="text-xs capitalize text-slate-400">{user?.role}</p>
        <div className="mt-3 rounded-lg border border-cyanGlow/20 bg-cyanGlow/10 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase text-cyan-100">Gym ID</p>
          <p className="mt-1 select-all text-sm font-bold text-white">{user?.gym_id}</p>
        </div>
        <button className="btn-ghost mt-4 w-full" onClick={handleLogout}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen lg:flex">
      <div className={`${open ? 'block' : 'hidden'} lg:block`}>{sidebar}</div>
      <main className="flex-1 p-4 lg:p-8">
        <button className="btn-ghost mb-4 lg:hidden" onClick={() => setOpen(true)}>
          <Menu size={18} /> Menu
        </button>
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
