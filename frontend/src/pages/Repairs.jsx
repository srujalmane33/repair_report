import { useEffect, useState } from 'react';
import API from '../api';
import { Wrench, Plus, RefreshCw, Clock } from 'lucide-react';

export default function Repairs() {
  const [repairs, setRepairs] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Repair Form State
  const [carId, setCarId] = useState('');
  const [repairId, setRepairId] = useState('');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch Repairs and Cars for Selection Dropdown
  const fetchData = async () => {
    setLoading(true);
    try {
      const [repairsRes, carsRes] = await Promise.all([
        API.get('/repairs'),
        API.get('/cars')
      ]);
      setRepairs(repairsRes.data);
      setCars(carsRes.data);
    } catch (err) {
      console.error('Error fetching repairs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle New Repair Job Submission
  const handleCreateRepair = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/repairs', {
        repairId: repairId || `REP-${Date.now().toString().slice(-4)}`,
        car: carId,
        issueTitle,
        issueDescription,
        priority,
        estimatedCost: Number(estimatedCost) || 0,
        repairStatus: 'Pending'
      });

      // Reset Form
      setRepairId('');
      setCarId('');
      setIssueTitle('');
      setIssueDescription('');
      setEstimatedCost('');

      // Refresh Table
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit repair ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Wrench className="text-amber-500 w-7 h-7" /> Repair Operations
          </h1>
          <p className="text-slate-500 text-sm">Track vehicle maintenance, costs, and repair job statuses</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className={`w-5 h-5 text-slate-600 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Create Repair Job Ticket */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-amber-500" /> Create Repair Ticket
        </h2>
        <form onSubmit={handleCreateRepair} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Repair ID (e.g. REP-1001)"
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            value={repairId}
            onChange={(e) => setRepairId(e.target.value)}
            required
          />

          <select
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
            value={carId}
            onChange={(e) => setCarId(e.target.value)}
            required
          >
            <option value="">-- Select Vehicle --</option>
            {cars.map((car) => (
              <option key={car._id} value={car._id}>
                {car.carNumber} ({car.vehicleName})
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Issue Title (e.g. Brake Pads)"
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            value={issueTitle}
            onChange={(e) => setIssueTitle(e.target.value)}
            required
          />

          <select
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
            <option value="Urgent">Urgent</option>
          </select>

          <input
            type="number"
            placeholder="Est. Cost ($)"
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
          />

          <input
            type="text"
            placeholder="Issue Description"
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 md:col-span-2"
            value={issueDescription}
            onChange={(e) => setIssueDescription(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="bg-amber-600 hover:bg-amber-700 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Log Repair Job'}
          </button>
        </form>
      </div>

      {/* Repairs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Active Repair Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
                <th className="px-6 py-3">Ticket ID</th>
                <th className="px-6 py-3">Vehicle Number</th>
                <th className="px-6 py-3">Issue</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Est. Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {repairs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    {loading ? 'Fetching repair records...' : 'No repairs logged yet.'}
                  </td>
                </tr>
              ) : (
                repairs.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">{item.repairId}</td>
                    <td className="px-6 py-4 text-slate-700">{item.car?.carNumber || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-900 font-medium">{item.issueTitle}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                        item.priority === 'High' || item.priority === 'Urgent'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full w-fit">
                        <Clock className="w-3.5 h-3.5" />
                        {item.repairStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">${item.estimatedCost}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}