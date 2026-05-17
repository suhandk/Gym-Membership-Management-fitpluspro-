import { Download, FileText, Mail, Plus, RefreshCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';

const paymentStatuses = ['Paid', 'Pending', 'Refund', 'Failed'];

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [dues, setDues] = useState([]);
  const [form, setForm] = useState({ memberId: '', amount: 1499, paymentMethod: 'UPI', paymentStatus: 'Paid', nextDueDate: new Date().toISOString().slice(0, 10) });
  const [sortOrder, setSortOrder] = useState('desc');
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    const [paymentRes, memberRes, dueRes] = await Promise.all([
      api.get('/payments', { params: { status: statusFilter || undefined, sortBy: 'updatedAt', sortOrder } }),
      api.get('/members', { params: { limit: 100 } }),
      api.get('/payments/due-alerts')
    ]);
    setPayments(paymentRes.data);
    setMembers(memberRes.data.members);
    setDues(dueRes.data);
    if (!form.memberId && memberRes.data.members[0]) setForm((current) => ({ ...current, memberId: memberRes.data.members[0]._id }));
  };

  useEffect(() => {
    load();
  }, [sortOrder, statusFilter]);

  const submit = async (event) => {
    event.preventDefault();
    await api.post('/payments', { ...form, nextDueDate: new Date(form.nextDueDate) });
    await load();
  };

  const updateStatus = async (paymentId, paymentStatus) => {
    await api.patch(`/payments/${paymentId}/status`, { paymentStatus });
    await load();
  };

  const sendReminder = async (id) => {
    const { data } = await api.post(`/payments/reminders/${id}`);
    alert(`Reminder simulated for ${data.to}`);
  };

  const downloadCsv = async () => {
    const { data } = await api.get('/payments/export/csv', { responseType: 'blob' });
    const url = URL.createObjectURL(data);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'payments.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadInvoice = async (id) => {
    const { data } = await api.get(`/payments/${id}/invoice`, { responseType: 'blob' });
    const url = URL.createObjectURL(data);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `invoice-${id}.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <section className="space-y-6">
        <div className="glass rounded-2xl p-5">
          <h1 className="text-2xl font-extrabold">Record Payment</h1>
          <form className="mt-5 grid gap-4" onSubmit={submit}>
            <select className="input" value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })}>
              {members.map((member) => <option key={member._id} value={member._id}>{member.fullName}</option>)}
            </select>
            <input className="input" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <select className="input" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
              <option>UPI</option><option>Cash</option><option>Card</option><option>Net Banking</option>
            </select>
            <select className="input" value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}>
              {paymentStatuses.map((status) => <option key={status}>{status}</option>)}
            </select>
            <input className="input" type="date" value={form.nextDueDate} onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })} />
            <button className="btn-primary"><Plus size={16} /> Save payment</button>
          </form>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="text-xl font-bold">Due Alerts</h2>
          <div className="mt-4 space-y-3">
            {dues.slice(0, 5).map((member) => (
              <div key={member._id} className="rounded-xl border border-orange-400/20 bg-orange-400/10 p-3">
                <p className="font-semibold">{member.fullName}</p>
                <p className="text-xs text-slate-400">{new Date(member.membershipEndDate).toLocaleDateString()}</p>
                <button className="btn-ghost mt-2" onClick={() => sendReminder(member._id)}><Mail size={15} /> Remind</button>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="glass rounded-2xl p-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <h2 className="text-2xl font-extrabold">Payment History</h2>
          <div className="flex flex-wrap gap-2">
            <select className="input w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {paymentStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <select className="input w-44" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
              <option value="desc">Modified newest</option>
              <option value="asc">Modified oldest</option>
            </select>
            <button className="btn-ghost" onClick={downloadCsv}><Download size={16} /> CSV</button>
            <button className="btn-ghost" onClick={load}><RefreshCcw size={16} /></button>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          {payments.length ? (
            <table className="w-full min-w-[780px]">
              <thead className="text-xs uppercase text-slate-500">
                <tr><th className="table-cell">Member</th><th className="table-cell">Amount</th><th className="table-cell">Method</th><th className="table-cell">Status</th><th className="table-cell">Due</th><th className="table-cell">Modified</th><th className="table-cell">Invoice</th></tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id} className="border-t border-white/10 hover:bg-white/5">
                    <td className="table-cell">{payment.memberId?.fullName}</td>
                    <td className="table-cell">₹{payment.amount.toLocaleString('en-IN')}</td>
                    <td className="table-cell">{payment.paymentMethod}</td>
                    <td className="table-cell">
                      <select className="input min-w-32" value={payment.paymentStatus} onChange={(e) => updateStatus(payment._id, e.target.value)}>
                        {paymentStatuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </td>
                    <td className="table-cell">{new Date(payment.nextDueDate).toLocaleDateString()}</td>
                    <td className="table-cell text-slate-400">{new Date(payment.updatedAt).toLocaleString()}</td>
                    <td className="table-cell"><button className="btn-ghost" onClick={() => downloadInvoice(payment._id)}><FileText size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState title="No payments recorded" />}
        </div>
      </section>
    </div>
  );
};

export default Payments;
