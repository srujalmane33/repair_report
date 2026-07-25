import { useEffect, useState } from 'react';
import API from '../api';
import { 
  DollarSign, 
  Plus, 
  RefreshCw, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Car as CarIcon, 
  X, 
  Wrench, 
  // TrendingUp, 
  ChevronRight,
  // ShieldAlert
} from 'lucide-react';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('General Service');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [selectedCar, setSelectedCar] = useState('');
  const [selectedRepair, setSelectedRepair] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Active Vehicle Modal/Drawer State
  const [activeCarModal, setActiveCarModal] = useState(null);

  // Fetch Expenses, Repairs, and Cars
  const fetchData = async () => {
    setLoading(true);
    try {
      const [expRes, repRes, carRes] = await Promise.all([
        API.get('/expenses'),
        API.get('/repairs'),
        API.get('/cars')
      ]);
      setExpenses(expRes.data);
      setRepairs(repRes.data);
      setCars(carRes.data);
    } catch (err) {
      console.error('Error fetching expenses data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Create Expense Submission
  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/expenses', {
        amount: Number(amount),
        category,
        invoiceNumber,
        car: selectedCar || undefined,
        repair: selectedRepair || undefined,
        paymentStatus: 'Pending'
      });

      // Clear Form
      setAmount('');
      setInvoiceNumber('');
      setSelectedCar('');
      setSelectedRepair('');

      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit expense record');
    } finally {
      setSubmitting(false);
    }
  };

  // Utility to compute stats for a specific car
  const getCarStats = (carId) => {
    const carRepairs = repairs.filter(
      (r) => (r.car?._id || r.car) === carId
    );
    const carExpenses = expenses.filter(
      (e) => (e.car?._id || e.car) === carId
    );

    const totalExpenseCost = carExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const totalRepairCost = carRepairs.reduce((sum, item) => sum + (Number(item.actualCost || item.estimatedCost) || 0), 0);
    
    return {
      repairs: carRepairs,
      expenses: carExpenses,
      totalCost: totalExpenseCost + totalRepairCost,
      repairCount: carRepairs.length,
      expenseCount: carExpenses.length
    };
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="text-emerald-600 w-7 h-7" /> Expense & Vehicle Cost History
          </h1>
          <p className="text-slate-500 text-sm">
            Manage billing invoices and click on any vehicle card to view detailed repair history & costs
          </p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className={`w-5 h-5 text-slate-600 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* SECTION 1: Interactive Vehicle Summary Cards */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <CarIcon className="w-5 h-5 text-blue-600" /> Fleet Vehicle Expense Summaries
        </h2>
        <p className="text-xs text-slate-500">Click a card to inspect total expense breakdown and full repair logs.</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cars.length === 0 ? (
            <div className="col-span-full p-6 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
              No registered vehicles found.
            </div>
          ) : (
            cars.map((car) => {
              const stats = getCarStats(car._id);
              return (
                <div
                  key={car._id}
                  onClick={() => setActiveCarModal(car)}
                  className="bg-white hover:bg-slate-50/80 p-5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600 group-hover:bg-emerald-500 transition-colors" />
                  
                  <div className="flex justify-between items-start mb-3 pl-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{car.brand}</span>
                      <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {car.carNumber}
                      </h3>
                      <p className="text-xs text-slate-500">{car.vehicleName}</p>
                    </div>
                    <span className="p-2 bg-slate-100 group-hover:bg-blue-50 text-slate-600 group-hover:text-blue-600 rounded-lg transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 pl-2 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-slate-400 font-medium">Total Cost</p>
                      <p className="text-base font-extrabold text-emerald-600">${stats.totalCost.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Repair Jobs</p>
                      <p className="text-base font-extrabold text-slate-800">{stats.repairCount} Tickets</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* SECTION 2: Add Expense Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-emerald-600" /> Log Invoice / Expense
        </h2>
        <form onSubmit={handleCreateExpense} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <input
            type="number"
            placeholder="Amount ($)"
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Invoice Number (e.g. INV-902)"
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            required
          />

          <select
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="General Service">General Service</option>
            <option value="Engine">Engine</option>
            <option value="Transmission">Transmission</option>
            <option value="Brake">Brake</option>
            <option value="Tyre">Tyre</option>
            <option value="Electrical">Electrical</option>
            <option value="Battery">Battery</option>
            <option value="Oil">Oil</option>
          </select>

          <select
            className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            value={selectedCar}
            onChange={(e) => setSelectedCar(e.target.value)}
          >
            <option value="">-- Link to Car --</option>
            {cars.map((car) => (
              <option key={car._id} value={car._id}>
                {car.carNumber} ({car.vehicleName})
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors disabled:opacity-50 md:col-span-3 lg:col-span-1"
          >
            {submitting ? 'Recording...' : 'Submit Expense'}
          </button>
        </form>
      </div>

      {/* SECTION 3: General Expense Records Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Global Recorded Invoices</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
                <th className="px-6 py-3">Invoice No.</th>
                <th className="px-6 py-3">Linked Vehicle</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    {loading ? 'Loading expenses data...' : 'No expense logs found.'}
                  </td>
                </tr>
              ) : (
                expenses.map((exp) => (
                  <tr key={exp._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-400" />
                      {exp.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-semibold">
                      {exp.car?.carNumber || 'Unlinked'}
                    </td>
                    <td className="px-6 py-4 text-slate-700">{exp.category}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">${exp.amount}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full inline-flex items-center gap-1 ${
                        exp.paymentStatus === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {exp.paymentStatus === 'Approved' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {exp.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(exp.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 4: VEHICLE REPAIR & EXPENSE HISTORY MODAL */}
      {activeCarModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold uppercase text-blue-400">{activeCarModal.brand} {activeCarModal.model}</span>
                <h2 className="text-2xl font-extrabold flex items-center gap-2 mt-1">
                  <CarIcon className="w-6 h-6 text-blue-500" />
                  {activeCarModal.carNumber}
                </h2>
                <p className="text-slate-400 text-sm mt-0.5">{activeCarModal.vehicleName}</p>
              </div>
              <button
                onClick={() => setActiveCarModal(null)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 flex-1 overflow-y-auto space-y-6 bg-slate-50">
              {/* Aggregate Financial Metrics */}
              {(() => {
                const stats = getCarStats(activeCarModal._id);
                return (
                  <>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                        <p className="text-xs font-semibold text-slate-400 uppercase">Total Accumulated</p>
                        <p className="text-xl font-black text-emerald-600 mt-1">${stats.totalCost.toLocaleString()}</p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                        <p className="text-xs font-semibold text-slate-400 uppercase">Repair Tickets</p>
                        <p className="text-xl font-black text-slate-800 mt-1">{stats.repairCount}</p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                        <p className="text-xs font-semibold text-slate-400 uppercase">Invoices Logged</p>
                        <p className="text-xl font-black text-slate-800 mt-1">{stats.expenseCount}</p>
                      </div>
                    </div>

                    {/* Detailed Repair Jobs History */}
                    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-4">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-amber-500" /> Repair History
                      </h3>

                      {stats.repairs.length === 0 ? (
                        <p className="text-xs text-slate-400 py-2">No repair jobs recorded for this vehicle.</p>
                      ) : (
                        <div className="space-y-3">
                          {stats.repairs.map((rep) => (
                            <div key={rep._id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center text-xs">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-slate-900">{rep.repairId}</span>
                                  <span className="px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">{rep.repairStatus}</span>
                                </div>
                                <p className="font-semibold text-slate-800 mt-1">{rep.issueTitle}</p>
                                <p className="text-slate-500">{rep.issueDescription || 'No details provided'}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-slate-900 text-sm">${rep.actualCost || rep.estimatedCost || 0}</p>
                                <p className="text-slate-400">{new Date(rep.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Detailed Expense / Invoice History */}
                    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-4">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-emerald-600" /> Linked Invoice Logs
                      </h3>

                      {stats.expenses.length === 0 ? (
                        <p className="text-xs text-slate-400 py-2">No individual invoices tied directly to this vehicle.</p>
                      ) : (
                        <div className="space-y-3">
                          {stats.expenses.map((exp) => (
                            <div key={exp._id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center text-xs">
                              <div>
                                <span className="font-mono font-bold text-slate-900">{exp.invoiceNumber}</span>
                                <p className="text-slate-600 mt-0.5">{exp.category}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-emerald-600 text-sm">${exp.amount}</p>
                                <p className="text-slate-400">{new Date(exp.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-white border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setActiveCarModal(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}