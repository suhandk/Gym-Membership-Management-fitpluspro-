import { Activity, Banknote, CalendarClock, TrendingUp, UserCheck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';
import StatCard from '../components/StatCard.jsx';

const colors = ['#22d3ee', '#8b5cf6', '#f97316', '#10b981'];
const activityAccent = {
  payment: 'bg-cyan-400/15 text-cyan-100',
  member: 'bg-violet-400/15 text-violet-100',
  attendance: 'bg-emerald-400/15 text-emerald-100'
};

const MembershipTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const memberCount = item.payload?.value || 0;

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/95 px-4 py-3 shadow-glow backdrop-blur">
      <div className="flex items-center gap-3">
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.payload?.fill || item.color }} />
        <div>
          <p className="text-sm font-bold text-white">{item.name}</p>
          <p className="mt-1 text-xs text-slate-400">Membership plan</p>
        </div>
      </div>
      <div className="mt-3 rounded-lg bg-white/5 px-3 py-2">
        <p className="text-xs uppercase text-slate-500">Members</p>
        <p className="text-2xl font-extrabold text-cyan-100">{memberCount}</p>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/dashboard/summary'), api.get('/dashboard/analytics')]).then(([summaryRes, analyticsRes]) => {
      setSummary(summaryRes.data);
      setAnalytics(analyticsRes.data);
    });
  }, []);

  const stats = summary?.stats || {};

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-semibold uppercase text-cyan-200">Executive Overview</p>
          <h1 className="mt-1 text-4xl font-extrabold">Gym Operations Dashboard</h1>
        </div>
        <p className="text-sm text-slate-400">Live commercial view for memberships, attendance, trainers, and revenue.</p>
      </header>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <StatCard icon={Users} label="Total Members" value={stats.totalMembers ?? '--'} />
        <StatCard icon={UserCheck} label="Active Members" value={stats.activeMembers ?? '--'} accent="from-emerald-400 to-cyanGlow" />
        <StatCard icon={CalendarClock} label="Expired" value={stats.expiredMemberships ?? '--'} accent="from-ember to-rose-500" />
        <StatCard icon={Banknote} label="Monthly Revenue" value={`₹${(stats.monthlyRevenue || 0).toLocaleString('en-IN')}`} />
        <StatCard icon={Activity} label="Today Visits" value={stats.todayAttendance ?? '--'} accent="from-indigo-400 to-aura" />
        <StatCard icon={TrendingUp} label="Trainers" value={stats.totalTrainers ?? '--'} accent="from-fuchsia-400 to-ember" />
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="glass rounded-2xl p-5">
          <h2 className="text-xl font-bold">Monthly Revenue</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer>
              <AreaChart data={analytics?.revenue || []}>
                <defs>
                  <linearGradient id="revenue" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155' }} />
                <Area type="monotone" dataKey="revenue" stroke="#22d3ee" fill="url(#revenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="text-xl font-bold">Membership Mix</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={analytics?.memberships || []} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
                  {(analytics?.memberships || []).map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} stroke="#020617" strokeWidth={2} />)}
                </Pie>
                <Tooltip content={<MembershipTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="glass rounded-2xl p-5">
          <h2 className="text-xl font-bold">Attendance Trend</h2>
          <div className="mt-5 h-64">
            <ResponsiveContainer>
              <BarChart data={analytics?.attendanceTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155' }} />
                <Bar dataKey="visits" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="text-xl font-bold">Recent Activity</h2>
          <div className="mt-5 space-y-3">
            {summary?.recentActivity?.length ? (
              summary.recentActivity.map((activity) => (
                <div key={`${activity.type}-${activity.id}`} className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase ${activityAccent[activity.type] || 'bg-white/10 text-slate-200'}`}>
                        {activity.type}
                      </span>
                      <p className="font-semibold">{activity.title}</p>
                    </div>
                    <p className="mt-1 text-sm text-slate-300">{activity.description}</p>
                    <p className="mt-1 text-xs text-slate-500">{new Date(activity.timestamp).toLocaleString()}</p>
                  </div>
                  {typeof activity.amount === 'number' && (
                    <span className="shrink-0 text-sm font-bold text-cyan-200">₹{activity.amount.toLocaleString('en-IN')}</span>
                  )}
                </div>
              ))
            ) : (
              <EmptyState title="No activity yet" message="Recent database activity will appear here after members, attendance, or payments change." />
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
