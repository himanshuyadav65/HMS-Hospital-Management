import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar, CheckCircle, XCircle, Clock, HeartPulse, User, MapPin } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { CardSkeleton, TableSkeleton } from '../../components/SkeletonLoader';

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    nextAppointment: null,
    upcomingAppointmentsList: [],
  });
  const [patientProfile, setPatientProfile] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, profileRes] = await Promise.all([
        API.get('/patient/stats'),
        API.get('/patients/profile/me')
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }
      if (profileRes.data.success) {
        setPatientProfile(profileRes.data.data);
      }
    } catch (err) {
      toast.error('Failed to load patient dashboard info');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    window.addEventListener('refreshStats', fetchDashboardData);
    return () => {
      window.removeEventListener('refreshStats', fetchDashboardData);
    };
  }, []);



  return (
    <div className="space-y-6">
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <TableSkeleton />
        </div>
      ) : (
        <>
          {/* Dashboard Summary Cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">Next Appointment</span>
                <div className="rounded-lg bg-teal-100 p-2 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400">
                  <Calendar size={20} />
                </div>
              </div>
              <h3 className="mt-4 text-lg font-bold truncate">
                {stats.nextAppointment ? `${stats.nextAppointment.date} @ ${stats.nextAppointment.time}` : 'None Scheduled'}
              </h3>
              <p className="mt-1 text-xs text-slate-400 truncate">
                {stats.nextAppointment ? `Dr. ${stats.nextAppointment.doctorId.firstName} ${stats.nextAppointment.doctorId.lastName}` : 'Book one below'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">Total Bookings</span>
                <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                  <Clock size={20} />
                </div>
              </div>
              <h3 className="mt-4 text-3xl font-bold">{stats.totalBookings}</h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">Completed Sessions</span>
                <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                  <CheckCircle size={20} />
                </div>
              </div>
              <h3 className="mt-4 text-3xl font-bold">{stats.completedAppointments}</h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">Cancelled Visits</span>
                <div className="rounded-lg bg-rose-100 p-2 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400">
                  <XCircle size={20} />
                </div>
              </div>
              <h3 className="mt-4 text-3xl font-bold">{stats.cancelledAppointments}</h3>
            </div>
          </div>

          {/* Quick Welcome & Action */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center justify-center md:justify-start space-x-2">
                <HeartPulse className="text-primary-500" size={22} />
                <span>Welcome back, {patientProfile?.userId?.firstName}!</span>
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg">
                Book consultations with certified specialists, manage your treatment courses, and track prescriptions in real time.
              </p>
            </div>
            <Link
              to="/patient/search"
              className="px-5 py-3 text-sm font-semibold rounded-xl bg-primary-600 hover:bg-primary-500 text-white shadow-md shadow-primary-600/10 transition-all shrink-0 text-center w-full md:w-auto"
            >
              {stats.totalBookings === 0 ? 'Book your first appointment' : 'Consult a Doctor Now'}
            </Link>
          </div>

          {/* Upcoming Appointment Queue */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Your Upcoming Consultations</h4>
            
            {(!stats.upcomingAppointmentsList || stats.upcomingAppointmentsList.length === 0) ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400">
                <p className="text-sm">You have no upcoming consultations scheduled</p>
                <Link to="/patient/search" className="mt-4 inline-block px-5 py-2.5 text-xs font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white shadow-md shadow-primary-600/10 transition-all">
                  Book your first appointment
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {stats.upcomingAppointmentsList.map((appt) => (
                  <div key={appt._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-800">
                        {appt.doctorId.image ? (
                          <img src={appt.doctorId.image} className="h-full w-full object-cover rounded-full" alt="" />
                        ) : (
                          `${appt.doctorId.firstName[0]}${appt.doctorId.lastName[0]}`
                        )}
                      </div>
                      <div>
                        <h5 className="font-bold text-slate-850 dark:text-white">
                          Dr. {appt.doctorId.firstName} {appt.doctorId.lastName}
                        </h5>
                        <p className="text-xs text-slate-400">{appt.department}</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800/60 pt-3 flex justify-between text-xs text-slate-500">
                      <div className="flex items-center space-x-1.5">
                        <Calendar size={14} className="text-slate-400" />
                        <span>{appt.date}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Clock size={14} className="text-slate-400" />
                        <span>{appt.time}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        appt.status === 'Approved' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300'
                      }`}>
                        {appt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PatientDashboard;
