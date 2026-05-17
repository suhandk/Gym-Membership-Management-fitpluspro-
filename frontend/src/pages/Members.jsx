import { Plus, QrCode, RefreshCcw, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';

const emptyForm = {
  fullName: '',
  age: 25,
  gender: 'Male',
  phoneNumber: '',
  email: '',
  address: '',
  height: 170,
  weight: 70,
  membershipPlan: '',
  trainerAssigned: '',
  emergencyContact: { name: '', phone: '', relationship: 'Family' },
  profilePhoto: '',
  membershipStatus: 'Active',
  membershipStartDate: new Date().toISOString().slice(0, 10),
  membershipEndDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString().slice(0, 10)
};

const Members = () => {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [qr, setQr] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);
  const [sortOrder, setSortOrder] = useState('desc');

  const load = async () => {
    const [memberRes, planRes, trainerRes] = await Promise.all([
      api.get('/members', { params: { search: query, limit: 100, sortBy: 'updatedAt', sortOrder } }),
      api.get('/membership-plans'),
      api.get('/trainers')
    ]);
    setMembers(memberRes.data.members);
    setPlans(planRes.data);
    setTrainers(trainerRes.data);
    if (!form.membershipPlan && planRes.data[0]) setForm((current) => ({ ...current, membershipPlan: planRes.data[0]._id }));
  };

  useEffect(() => {
    load();
  }, [sortOrder]);

  const bmi = useMemo(() => {
    const h = Number(form.height) / 100;
    return h ? (Number(form.weight) / (h * h)).toFixed(1) : '0.0';
  }, [form.height, form.weight]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });
    const payload = {
      fullName: form.fullName,
      age: Number(form.age),
      gender: form.gender,
      phoneNumber: form.phoneNumber,
      email: form.email,
      address: form.address,
      height: Number(form.height),
      weight: Number(form.weight),
      membershipPlan: form.membershipPlan,
      trainerAssigned: form.trainerAssigned || undefined,
      emergencyContact: form.emergencyContact,
      profilePhoto: form.profilePhoto,
      membershipStatus: form.membershipStatus,
      membershipStartDate: new Date(form.membershipStartDate),
      membershipEndDate: new Date(form.membershipEndDate)
    };
    try {
      if (editing) await api.put(`/members/${editing}`, payload);
      else await api.post('/members', payload);
      setEditing(null);
      setForm({ ...emptyForm, membershipPlan: plans[0]?._id || '' });
      setFeedback({ type: 'success', message: editing ? 'Member updated successfully.' : 'Member added successfully.' });
      await load();
    } catch (error) {
      const apiMessage = error.response?.data?.errors?.map((item) => `${item.field}: ${item.message}`).join(', ');
      setFeedback({ type: 'error', message: apiMessage || error.response?.data?.message || 'Unable to save member. Please check the form and try again.' });
    } finally {
      setSaving(false);
    }
  };

  const edit = (member) => {
    setEditing(member._id);
    setForm({
      ...member,
      membershipPlan: member.membershipPlan?._id || member.membershipPlan,
      trainerAssigned: member.trainerAssigned?._id || '',
      membershipStartDate: member.membershipStartDate?.slice(0, 10),
      membershipEndDate: member.membershipEndDate?.slice(0, 10)
    });
  };

  const remove = async (id) => {
    await api.delete(`/members/${id}`);
    await load();
  };

  const renew = async (member) => {
    await api.post(`/members/${member._id}/renew`, { planId: member.membershipPlan?._id, paymentMethod: 'UPI' });
    await load();
  };

  const showQr = async (id) => {
    const { data } = await api.get(`/members/${id}/qr`);
    setQr(data.qr);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <section className="glass rounded-2xl p-5">
        <h1 className="text-2xl font-extrabold">{editing ? 'Edit Member' : 'Add Member'}</h1>
        <form className="mt-5 grid gap-4" onSubmit={submit}>
          <input className="input" placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <div className="grid grid-cols-3 gap-3">
            <input className="input" type="number" min="14" max="90" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required />
            <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
            <input className="input" value={bmi} readOnly title="BMI auto-calculated by frontend preview and backend schema" />
          </div>
          <input className="input" placeholder="Phone number" pattern="[6-9][0-9]{9}" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} required />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <textarea className="input" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" type="number" min="120" max="230" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} required />
            <input className="input" type="number" min="30" max="250" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} required />
          </div>
          <select className="input" value={form.membershipPlan} onChange={(e) => setForm({ ...form, membershipPlan: e.target.value })} required>
            {plans.map((plan) => <option key={plan._id} value={plan._id}>{plan.planName}</option>)}
          </select>
          <select className="input" value={form.trainerAssigned || ''} onChange={(e) => setForm({ ...form, trainerAssigned: e.target.value })}>
            <option value="">No trainer</option>
            {trainers.map((trainer) => <option key={trainer._id} value={trainer._id}>{trainer.trainerName}</option>)}
          </select>
          <input className="input" placeholder="Emergency contact name" value={form.emergencyContact.name} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, name: e.target.value } })} required />
          <input className="input" placeholder="Emergency phone" pattern="[6-9][0-9]{9}" value={form.emergencyContact.phone} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, phone: e.target.value } })} required />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" type="date" value={form.membershipStartDate} onChange={(e) => setForm({ ...form, membershipStartDate: e.target.value })} required />
            <input className="input" type="date" value={form.membershipEndDate} onChange={(e) => setForm({ ...form, membershipEndDate: e.target.value })} required />
          </div>
          {feedback.message && (
            <p className={`rounded-lg border px-3 py-2 text-sm ${feedback.type === 'success' ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-100' : 'border-red-400/30 bg-red-400/10 text-red-100'}`}>
              {feedback.message}
            </p>
          )}
          <button className="btn-primary" disabled={saving || !plans.length}>
            <Plus size={16} /> {saving ? 'Saving...' : editing ? 'Update member' : 'Create member'}
          </button>
        </form>
      </section>
      <section className="glass rounded-2xl p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-2xl font-extrabold">Members</h2>
          <div className="flex gap-2">
            <select className="input w-44" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
              <option value="desc">Modified newest</option>
              <option value="asc">Modified oldest</option>
            </select>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
              <input className="input pl-9" placeholder="Search members" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
            </div>
            <button className="btn-ghost" onClick={load}><RefreshCcw size={16} /></button>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          {members.length ? (
            <table className="w-full min-w-[860px]">
              <thead className="text-xs uppercase text-slate-500">
                <tr><th className="table-cell">Member</th><th className="table-cell">Plan</th><th className="table-cell">Trainer</th><th className="table-cell">BMI</th><th className="table-cell">Status</th><th className="table-cell">Modified</th><th className="table-cell">Actions</th></tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member._id} className="border-t border-white/10 hover:bg-white/5">
                    <td className="table-cell"><p className="font-semibold">{member.fullName}</p><p className="text-xs text-slate-400">{member.phoneNumber}</p></td>
                    <td className="table-cell">{member.membershipPlan?.planName}</td>
                    <td className="table-cell">{member.trainerAssigned?.trainerName || 'Unassigned'}</td>
                    <td className="table-cell">{member.bmi}</td>
                    <td className="table-cell"><span className="rounded-full bg-white/10 px-3 py-1 text-xs">{member.membershipStatus}</span></td>
                    <td className="table-cell text-slate-400">{new Date(member.updatedAt).toLocaleString()}</td>
                    <td className="table-cell">
                      <div className="flex flex-wrap gap-2">
                        <button className="btn-ghost" onClick={() => edit(member)}>Edit</button>
                        <button className="btn-ghost" onClick={() => renew(member)}>Renew</button>
                        <button className="btn-ghost" onClick={() => showQr(member._id)}><QrCode size={16} /></button>
                        <button className="btn-ghost" onClick={() => remove(member._id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState title="No members found" />}
        </div>
        {qr && <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4"><img src={qr} alt="Member QR code" className="h-40 w-40 rounded-lg bg-white p-2" /></div>}
      </section>
    </div>
  );
};

export default Members;
