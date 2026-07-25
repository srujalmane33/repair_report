import { useEffect, useState } from 'react';
import API from '../api';
import { Building, Users,  Trash2, ShieldCheck,  } from 'lucide-react';

export default function SuperAdmin() {
  const [offices, setOffices] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [officeName, setOfficeName] = useState('');
  const [officeCode, setOfficeCode] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');

  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userRole, setUserRole] = useState('Admin');
  const [userOffice, setUserOffice] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [officesRes, usersRes] = await Promise.all([
        API.get('/offices'),
        API.get('/users')
      ]);
      setOffices(officesRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error('Error loading admin control panel:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleAddOffice = async (e) => {
    e.preventDefault();
    try {
      await API.post('/offices', { name: officeName, code: officeCode, location: officeLocation });
      setOfficeName('');
      setOfficeCode('');
      setOfficeLocation('');
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create office');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await API.post('/users', {
        name: userName,
        email: userEmail,
        password: userPassword,
        role: userRole,
        office: userOffice || 'Headquarters'
      });
      setUserName('');
      setUserEmail('');
      setUserPassword('');
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleDeleteOffice = async (id) => {
    if (!confirm('Are you sure you want to delete this office location?')) return;
    try {
      await API.delete(`/offices/${id}`);
      fetchAdminData();
    } catch (err) {
      alert('Error deleting office');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="text-blue-600 w-7 h-7" /> Super Admin Operations
        </h1>
        <p className="text-slate-500 text-sm">System-wide office setup, role management, and access controls</p>
      </div>

      {/* SECTION 1: Office Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-600" /> Add New Office
          </h2>
          <form onSubmit={handleAddOffice} className="space-y-3">
            <input
              type="text"
              placeholder="Office Name (e.g. Depot West)"
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              value={officeName}
              onChange={(e) => setOfficeName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Office Code (e.g. OFF-W)"
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              value={officeCode}
              onChange={(e) => setOfficeCode(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Location City"
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              value={officeLocation}
              onChange={(e) => setOfficeLocation(e.target.value)}
              required
            />
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition-colors"
            >
              Create Office
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 font-bold text-slate-900">Active Offices</div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="p-3 pl-6">Code</th>
                <th className="p-3">Office Name</th>
                <th className="p-3">Location</th>
                <th className="p-3 text-right pr-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {offices.map((off) => (
                <tr key={off._id} className="hover:bg-slate-50">
                  <td className="p-3 pl-6 font-mono font-bold text-slate-900">{off.code}</td>
                  <td className="p-3 text-slate-800 font-medium">{off.name}</td>
                  <td className="p-3 text-slate-600">{off.location}</td>
                  <td className="p-3 text-right pr-6">
                    <button
                      onClick={() => handleDeleteOffice(off._id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: User Provisioning */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" /> Provision System User
          </h2>
          <form onSubmit={handleAddUser} className="space-y-3">
            <input
              type="text"
              placeholder="Full Name"
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email Address"
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              value={userPassword}
              onChange={(e) => setUserPassword(e.target.value)}
              required
            />
            <select
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
            >
              <option value="Admin">Admin</option>
              <option value="Mechanic">Mechanic</option>
              <option value="Super Admin">Super Admin</option>
            </select>
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg text-sm transition-colors"
            >
              Add User Account
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 font-bold text-slate-900">Registered Accounts</div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="p-3 pl-6">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Office</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="p-3 pl-6 font-semibold text-slate-900">{u.name}</td>
                  <td className="p-3 text-slate-600">{u.email}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600">{u.office || 'Headquarters'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}