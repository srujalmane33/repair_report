import { useEffect, useState, useContext } from 'react';
import API from '../api';
import { AuthContext } from '../context/AuthContext';
import { Car, Wrench, LogOut, Plus } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const [cars, setCars] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [newCarNumber, setNewCarNumber] = useState('');
  const [newVehicleName, setNewVehicleName] = useState('');

  const fetchData = async () => {
    try {
      const [carsRes, repairsRes] = await Promise.all([
        API.get('/cars'),
        API.get('/repairs')
      ]);
      setCars(carsRes.data);
      setRepairs(repairsRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCar = async (e) => {
    e.preventDefault();
    if (!newCarNumber || !newVehicleName) return;

    try {
      await API.post('/cars', {
        carNumber: newCarNumber,
        vehicleName: newVehicleName,
        brand: 'Standard',
        model: 'V1',
        year: 2024,
        fuelType: 'Diesel'
      });
      setNewCarNumber('');
      setNewVehicleName('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding car');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Top Navbar */}
      <header className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center space-x-3">
          <Car className="text-blue-500 w-7 h-7" />
          <h1 className="text-xl font-bold">Fleet Manager</h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm bg-slate-800 px-3 py-1 rounded-full text-slate-300">
            {user?.name} ({user?.role})
          </span>
          <button
            onClick={logout}
            className="flex items-center space-x-1 text-red-400 hover:text-red-300 text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase">Total Fleet Vehicles</p>
              <p className="text-4xl font-extrabold text-slate-900 mt-1">{cars.length}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-full text-blue-600">
              <Car className="w-8 h-8" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase">Active Repair Jobs</p>
              <p className="text-4xl font-extrabold text-slate-900 mt-1">{repairs.length}</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-full text-amber-600">
              <Wrench className="w-8 h-8" />
            </div>
          </div>
        </div>

        {/* Quick Add Vehicle Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center space-x-2">
            <Plus className="w-5 h-5 text-blue-600" />
            <span>Add New Vehicle</span>
          </h2>
          <form onSubmit={handleAddCar} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Car Plate No. (e.g. FLT-102)"
              className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={newCarNumber}
              onChange={(e) => setNewCarNumber(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Vehicle Name (e.g. Ford Transit)"
              className="p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={newVehicleName}
              onChange={(e) => setNewVehicleName(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors"
            >
              Save Vehicle
            </button>
          </form>
        </div>

        {/* Fleet Vehicle Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Registered Vehicles</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
                  <th className="px-6 py-3">Car Number</th>
                  <th className="px-6 py-3">Vehicle Name</th>
                  <th className="px-6 py-3">Fuel Type</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {cars.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-4 text-center text-slate-400">
                      No vehicles added yet. Use the form above to add one.
                    </td>
                  </tr>
                ) : (
                  cars.map((car) => (
                    <tr key={car._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-semibold text-slate-900">{car.carNumber}</td>
                      <td className="px-6 py-4 text-slate-700">{car.vehicleName}</td>
                      <td className="px-6 py-4 text-slate-600">{car.fuelType}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
                          {car.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}