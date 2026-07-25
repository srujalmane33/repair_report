import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Car, Wrench, DollarSign, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';

export default function DashboardLayout({ children }) {
  const { user, logout } = useContext(AuthContext);

  // Default navigation items available to all roles
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Repairs', path: '/repairs', icon: Wrench },
    { name: 'Expenses', path: '/expenses', icon: DollarSign },
  ];

  // Dynamically attach Super Admin control panel for Super Admin users
  if (user?.role === 'Super Admin') {
    navItems.push({ name: 'Super Admin', path: '/super-admin', icon: ShieldCheck });
  }

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between p-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-3 px-3 py-4 mb-6 border-b border-slate-800">
            <Car className="text-blue-500 w-8 h-8" />
            <span className="font-bold text-lg tracking-wide">Fleet Manager</span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Footer Account Summary */}
        <div className="border-t border-slate-800 pt-4 px-2 flex items-center justify-between">
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* Main Page Area */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-xs">
          <h2 className="text-xl font-bold text-slate-800">Fleet Control Center</h2>
          <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
            {user?.office || 'Headquarters'}
          </span>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}