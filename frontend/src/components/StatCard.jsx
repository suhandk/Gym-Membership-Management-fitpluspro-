const StatCard = ({ icon: Icon, label, value, accent = 'from-cyanGlow to-aura' }) => (
  <div className="glass rounded-2xl p-5 transition hover:-translate-y-1">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="mt-2 text-3xl font-extrabold text-white">{value}</p>
      </div>
      <div className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${accent}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

export default StatCard;
