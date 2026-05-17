import { LogIn, LogOut, RefreshCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';

const Attendance = () => {
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [memberId, setMemberId] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    const [memberRes, attendanceRes] = await Promise.all([
      api.get('/members', { params: { status: 'Active', limit: 100 } }),
      api.get('/attendance', { params: { limit: 80, sortBy: 'updatedAt', sortOrder } })
    ]);
    setMembers(memberRes.data.members);
    setAttendance(attendanceRes.data);
    if (!memberId && memberRes.data.members[0]) setMemberId(memberRes.data.members[0]._id);
  };

  useEffect(() => {
    load();
  }, [sortOrder]);

  const checkIn = async () => {
    if (!memberId) return;
    try {
      setFeedback('');
      await api.post('/attendance/check-in', { memberId });
      setFeedback('Member checked in successfully.');
      await load();
    } catch (error) {
      setFeedback(error.response?.data?.message || 'Unable to check in member.');
    }
  };

  const checkOut = async (id) => {
    try {
      setFeedback('');
      await api.patch(`/attendance/${id}/check-out`);
      setFeedback('Member checked out successfully.');
      await load();
    } catch (error) {
      setFeedback(error.response?.data?.message || 'Unable to check out member.');
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase text-cyan-200">Access Control</p>
        <h1 className="text-4xl font-extrabold">Attendance Management</h1>
      </header>
      <section className="glass rounded-2xl p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <select className="input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            {members.map((member) => <option key={member._id} value={member._id}>{member.fullName} - {member.phoneNumber}</option>)}
          </select>
          <select className="input" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="desc">Modified newest</option>
            <option value="asc">Modified oldest</option>
          </select>
          <button className="btn-primary" onClick={checkIn}><LogIn size={16} /> Check in</button>
          <button className="btn-ghost" onClick={load}><RefreshCcw size={16} /> Refresh</button>
        </div>
        {feedback && <p className="mt-4 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200">{feedback}</p>}
      </section>
      <section className="glass rounded-2xl p-5">
        <h2 className="text-2xl font-extrabold">Live & Recent Attendance</h2>
        <div className="mt-5 overflow-x-auto">
          {attendance.length ? (
            <table className="w-full min-w-[760px]">
              <thead className="text-xs uppercase text-slate-500">
                <tr><th className="table-cell">Member</th><th className="table-cell">Check In</th><th className="table-cell">Check Out</th><th className="table-cell">Duration</th><th className="table-cell">Modified</th><th className="table-cell">Action</th></tr>
              </thead>
              <tbody>
                {attendance.map((record) => (
                  <tr key={record._id} className="border-t border-white/10 hover:bg-white/5">
                    <td className="table-cell"><p className="font-semibold">{record.memberId?.fullName}</p><p className="text-xs text-slate-400">{record.memberId?.phoneNumber}</p></td>
                    <td className="table-cell">{new Date(record.checkInTime).toLocaleString()}</td>
                    <td className="table-cell">{record.checkOutTime ? new Date(record.checkOutTime).toLocaleString() : 'Inside gym'}</td>
                    <td className="table-cell">{record.workoutDuration || 0} min</td>
                    <td className="table-cell text-slate-400">{new Date(record.updatedAt).toLocaleString()}</td>
                    <td className="table-cell">{!record.checkOutTime && <button className="btn-ghost" onClick={() => checkOut(record._id)}><LogOut size={16} /> Check out</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState title="No attendance records" />}
        </div>
      </section>
    </div>
  );
};

export default Attendance;
