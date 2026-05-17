import { Plus, Trash2, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';

const blank = { trainerName: '', specialization: '', experienceYears: 3, salary: 45000, phone: '', email: '' };

const Trainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [members, setMembers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [assignments, setAssignments] = useState({});
  const [selectedTrainerId, setSelectedTrainerId] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    const [trainerRes, memberRes] = await Promise.all([
      api.get('/trainers'),
      api.get('/members', { params: { limit: 200 } })
    ]);
    setTrainers(trainerRes.data);
    setMembers(memberRes.data.members);
    if (!selectedTrainerId && trainerRes.data[0]) setSelectedTrainerId(trainerRes.data[0]._id);
    if (!selectedMemberId && memberRes.data.members[0]) setSelectedMemberId(memberRes.data.members[0]._id);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (editing) await api.put(`/trainers/${editing}`, form);
    else await api.post('/trainers', form);
    setEditing(null);
    setForm(blank);
    await load();
  };

  const edit = (trainer) => {
    setEditing(trainer._id);
    setForm({
      trainerName: trainer.trainerName,
      specialization: trainer.specialization,
      experienceYears: trainer.experienceYears,
      salary: trainer.salary,
      phone: trainer.phone,
      email: trainer.email
    });
  };

  const remove = async (id) => {
    await api.delete(`/trainers/${id}`);
    await load();
  };

  const assignMember = async (trainerId, explicitMemberId) => {
    const memberId = explicitMemberId || assignments[trainerId];
    if (!trainerId || !memberId) {
      setFeedback('Select both a trainer and a member before assigning.');
      return;
    }
    try {
      setFeedback('');
      await api.post(`/trainers/${trainerId}/assign-member`, { memberId });
      setFeedback('Member assigned to trainer.');
      await load();
    } catch (error) {
      setFeedback(error.response?.data?.message || 'Unable to assign member.');
    }
  };

  const unassignMember = async (trainerId, memberId) => {
    try {
      setFeedback('');
      await api.delete(`/trainers/${trainerId}/assign-member/${memberId}`);
      setFeedback('Member removed from trainer.');
      await load();
    } catch (error) {
      setFeedback(error.response?.data?.message || 'Unable to remove member.');
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <section className="glass rounded-2xl p-5">
        <h1 className="text-2xl font-extrabold">{editing ? 'Edit Trainer' : 'Add Trainer'}</h1>
        <form className="mt-5 grid gap-4" onSubmit={submit}>
          <input className="input" placeholder="Trainer name" value={form.trainerName} onChange={(e) => setForm({ ...form, trainerName: e.target.value })} required />
          <input className="input" placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" type="number" min="0" placeholder="Experience" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
            <input className="input" type="number" min="0" placeholder="Salary" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
          </div>
          <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <button className="btn-primary"><Plus size={16} /> {editing ? 'Update trainer' : 'Create trainer'}</button>
        </form>
      </section>
      <section className="glass rounded-2xl p-5">
        <h2 className="text-2xl font-extrabold">Trainer Team</h2>
        {feedback && <p className="mt-4 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200">{feedback}</p>}
        <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Assign member to trainer</p>
          <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
            <select className="input" value={selectedTrainerId} onChange={(e) => setSelectedTrainerId(e.target.value)}>
              <option value="">Select trainer</option>
              {trainers.map((trainer) => <option key={trainer._id} value={trainer._id}>{trainer.trainerName}</option>)}
            </select>
            <select className="input" value={selectedMemberId} onChange={(e) => setSelectedMemberId(e.target.value)}>
              <option value="">Select member</option>
              {members.map((member) => <option key={member._id} value={member._id}>{member.fullName} - {member.membershipStatus}</option>)}
            </select>
            <button className="btn-primary" type="button" onClick={() => assignMember(selectedTrainerId, selectedMemberId)}>Assign</button>
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {trainers.length ? trainers.map((trainer) => (
            <article key={trainer._id} className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:-translate-y-1 hover:bg-white/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{trainer.trainerName}</h3>
                  <p className="text-sm text-cyan-200">{trainer.specialization}</p>
                </div>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyanGlow to-aura">
                  <UsersRound size={18} />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-slate-950/50 p-3"><p className="text-slate-500">Experience</p><p className="font-bold">{trainer.experienceYears} yrs</p></div>
                <div className="rounded-lg bg-slate-950/50 p-3"><p className="text-slate-500">Assigned</p><p className="font-bold">{trainer.assignedMembers?.length || 0}</p></div>
              </div>
              <p className="mt-4 text-sm text-slate-400">{trainer.email}</p>
              <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/40 p-3">
                <p className="text-xs font-semibold uppercase text-slate-500">Assign member</p>
                <div className="mt-2 grid gap-2">
                  <select className="input" value={assignments[trainer._id] || ''} onChange={(e) => setAssignments({ ...assignments, [trainer._id]: e.target.value })}>
                    <option value="">Select member</option>
                    {members.map((member) => <option key={member._id} value={member._id}>{member.fullName} - {member.membershipStatus}</option>)}
                  </select>
                  <button className="btn-primary" type="button" onClick={() => assignMember(trainer._id)}>Assign</button>
                </div>
                <div className="mt-3 space-y-2">
                  {(trainer.assignedMembers || []).slice(0, 4).map((member) => (
                    <div key={member._id} className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
                      <span>{member.fullName}</span>
                      <button className="text-xs font-semibold text-cyan-200" onClick={() => unassignMember(trainer._id, member._id)}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="btn-ghost" onClick={() => edit(trainer)}>Edit</button>
                <button className="btn-ghost" onClick={() => remove(trainer._id)}><Trash2 size={16} /></button>
              </div>
            </article>
          )) : <EmptyState title="No trainers found" />}
        </div>
      </section>
    </div>
  );
};

export default Trainers;
