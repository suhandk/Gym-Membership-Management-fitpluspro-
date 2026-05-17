const EmptyState = ({ title = 'Nothing here yet', message = 'Records will appear as soon as data is available.' }) => (
  <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
    <p className="font-semibold text-slate-200">{title}</p>
    <p className="mt-1 text-sm text-slate-500">{message}</p>
  </div>
);

export default EmptyState;
