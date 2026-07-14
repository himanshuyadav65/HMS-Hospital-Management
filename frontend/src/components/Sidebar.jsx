import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Settings,
  HeartPulse,
  Clock,
  UserSquare2,
  FileText,
  Star,
  Activity,
  Layers,
  LogOut
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const getLinks = () => {
    switch (user?.role) {
      case 'Admin':
        return [
          { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Manage Doctors', path: '/admin/doctors', icon: Users },
          { name: 'Manage Patients', path: '/admin/patients', icon: UserSquare2 },
          { name: 'Departments', path: '/admin/departments', icon: Layers },
          { name: 'Manage Reviews', path: '/admin/reviews', icon: Star },
        ];
      case 'Doctor':
        return [
          { name: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
          { name: 'Manage Schedule', path: '/doctor/schedule', icon: Clock },
          { name: 'Edit Profile', path: '/doctor/profile', icon: Settings },
        ];
      case 'Patient':
        return [
          { name: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
          { name: 'Find Doctor', path: '/patient/search', icon: Users },
          { name: 'My Appointments', path: '/patient/appointments', icon: Calendar },
          { name: 'Prescriptions', path: '/patient/prescriptions', icon: FileText },
          { name: 'Edit Profile', path: '/patient/profile', icon: Settings },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800 shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 space-x-3 bg-slate-950/40">
        <div className="bg-primary-500 p-2 rounded-lg text-white">
          <HeartPulse size={20} />
        </div>
        <span className="font-bold text-lg text-white tracking-wide">HMS Hospital</span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-600/10'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`
              }
            >
              <Icon size={18} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <button
          onClick={logout}
          className="flex w-full items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all text-red-400 hover:bg-slate-800 hover:text-red-300"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-400">HMS Portal</p>
        <p className="mt-0.5 text-[10px]">© 2026 HMS Systems</p>
      </div>
    </aside>
  );
};

export default Sidebar;
