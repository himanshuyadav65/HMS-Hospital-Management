import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  Calendar,
  DollarSign,
  Plus,
  Trash2,
  Edit,
  Search,
  Star,
  Activity,
  User,
  Heart,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { TableSkeleton, CardSkeleton } from '../../components/SkeletonLoader';
import ReviewStars from '../../components/ReviewStars';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  
  // Doctors state
  const [doctors, setDoctors] = useState([]);
  const [searchDoctor, setSearchDoctor] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [showDocModal, setShowDocModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [docForm, setDocForm] = useState({
    firstName: '',
    lastName: '',
    department: 'Cardiology',
    speciality: '',
  });

  // Patients state
  const [patients, setPatients] = useState([]);
  const [searchPatient, setSearchPatient] = useState('');
  const [showPatModal, setShowPatModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [patForm, setPatForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: '',
    address: '',
    medicalHistory: '',
  });

  // Reviews state
  const [reviews, setReviews] = useState([]);

  // Departments state
  const [departments, setDepartments] = useState([]);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: '', description: '', iconName: 'Activity' });

  // Appointments state
  const [appointments, setAppointments] = useState([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, docsRes, patientsRes, reviewsRes, deptsRes, apptsRes] = await Promise.all([
        API.get('/admin/analytics'),
        API.get('/doctors'),
        API.get('/admin/patients'),
        API.get('/admin/reviews'),
        API.get('/departments'),
        API.get('/appointments'),
      ]);

      if (analyticsRes.data.success) setAnalytics(analyticsRes.data.data);
      if (docsRes.data.success) setDoctors(docsRes.data.data);
      if (patientsRes.data.success) setPatients(patientsRes.data.data);
      if (reviewsRes.data.success) setReviews(reviewsRes.data.data);
      if (deptsRes.data.success) setDepartments(deptsRes.data.data);
      if (apptsRes.data.success) setAppointments(apptsRes.data.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/admin/doctors')) {
      setActiveTab('doctors');
    } else if (path.includes('/admin/patients')) {
      setActiveTab('patients');
    } else if (path.includes('/admin/appointments')) {
      setActiveTab('appointments');
    } else if (path.includes('/admin/departments')) {
      setActiveTab('departments');
    } else if (path.includes('/admin/reviews')) {
      setActiveTab('reviews');
    } else {
      setActiveTab('analytics');
    }
  }, [location.pathname]);

  const handleTabClick = (tabId) => {
    if (tabId === 'analytics') {
      navigate('/admin/dashboard');
    } else {
      navigate(`/admin/${tabId}`);
    }
  };

  // Manage Doctors CRUD
  const handleDocSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDoctor) {
        const res = await API.put(`/admin/doctors/${editingDoctor._id}`, docForm);
        if (res.data.success) {
          toast.success('Doctor updated successfully');
          setShowDocModal(false);
          fetchDashboardData();
        }
      } else {
        const res = await API.post('/admin/doctors', docForm);
        if (res.data.success) {
          toast.success('Doctor added successfully');
          setShowDocModal(false);
          fetchDashboardData();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleEditDoctorClick = (doc) => {
    setEditingDoctor(doc);
    setDocForm({
      firstName: doc.firstName,
      lastName: doc.lastName,
      department: doc.department,
      speciality: doc.speciality || '',
    });
    setShowDocModal(true);
  };

  const handleAddDoctorClick = () => {
    setEditingDoctor(null);
    setDocForm({
      firstName: '',
      lastName: '',
      department: departments[0]?.name || 'Cardiology',
      speciality: '',
    });
    setShowDocModal(true);
  };

  const handleDeleteDoctor = async (id) => {
    if (window.confirm('Are you sure you want to delete this doctor? All appointments and reviews will be removed.')) {
      try {
        const res = await API.delete(`/admin/doctors/${id}`);
        if (res.data.success) {
          toast.success('Doctor deleted');
          fetchDashboardData();
        }
      } catch (err) {
        toast.error('Failed to delete doctor');
      }
    }
  };

  // Patient CRUD handlers
  const handlePatSubmit = async (e) => {
    e.preventDefault();
    const historyArray = patForm.medicalHistory
      ? patForm.medicalHistory.split(',').map((h) => h.trim()).filter((h) => h)
      : [];
    const payload = { ...patForm, medicalHistory: historyArray };

    try {
      if (editingPatient) {
        const res = await API.put(`/admin/patients/${editingPatient._id}`, payload);
        if (res.data.success) {
          toast.success('Patient profile updated');
          setShowPatModal(false);
          fetchDashboardData();
        }
      } else {
        if (!patForm.password) return toast.error('Password is required');
        const res = await API.post('/admin/patients', payload);
        if (res.data.success) {
          toast.success('Patient profile created');
          setShowPatModal(false);
          fetchDashboardData();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleEditPatientClick = (pat) => {
    setEditingPatient(pat);
    setPatForm({
      email: pat.userId?.email || '',
      password: '',
      firstName: pat.userId?.firstName || '',
      lastName: pat.userId?.lastName || '',
      phone: pat.userId?.phone || '',
      dateOfBirth: pat.dateOfBirth ? pat.dateOfBirth.split('T')[0] : '',
      gender: pat.gender || 'Male',
      bloodGroup: pat.bloodGroup || '',
      address: pat.address || '',
      medicalHistory: pat.medicalHistory ? pat.medicalHistory.join(', ') : '',
    });
    setShowPatModal(true);
  };

  const handleAddPatientClick = () => {
    setEditingPatient(null);
    setPatForm({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phone: '',
      dateOfBirth: '',
      gender: 'Male',
      bloodGroup: '',
      address: '',
      medicalHistory: '',
    });
    setShowPatModal(true);
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient? All appointments and reviews will be removed.')) {
      try {
        const res = await API.delete(`/admin/patients/${id}`);
        if (res.data.success) {
          toast.success('Patient deleted');
          fetchDashboardData();
        }
      } catch (err) {
        toast.error('Failed to delete patient');
      }
    }
  };

  // Manage Specialties/Departments
  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/departments', deptForm);
      if (res.data.success) {
        toast.success('Department created successfully');
        setShowDeptModal(false);
        setDeptForm({ name: '', description: '', iconName: 'Activity' });
        fetchDashboardData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create department');
    }
  };

  const handleDeleteDept = async (id) => {
    if (window.confirm('Are you sure you want to remove this department?')) {
      try {
        const res = await API.delete(`/departments/${id}`);
        if (res.data.success) {
          toast.success('Department removed');
          fetchDashboardData();
        }
      } catch (err) {
        toast.error('Failed to delete department');
      }
    }
  };

  const handleUpdateAppointmentStatus = async (id, status) => {
    try {
      const res = await API.put(`/appointments/${id}/status`, { status });
      if (res.data.success) {
        toast.success(`Appointment status updated to ${status}`);
        fetchDashboardData();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteReview = async (id) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        const res = await API.delete(`/admin/reviews/${id}`);
        if (res.data.success) {
          toast.success('Review deleted');
          fetchDashboardData();
        }
      } catch (err) {
        toast.error('Failed to delete review');
      }
    }
  };

  // Search & Filters
  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch = `${doc.userId.firstName} ${doc.userId.lastName}`
      .toLowerCase()
      .includes(searchDoctor.toLowerCase());
    const matchesDept = selectedDept === 'All' || doc.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const filteredPatients = patients.filter((pat) =>
    `${pat.userId?.firstName} ${pat.userId?.lastName}`
      .toLowerCase()
      .includes(searchPatient.toLowerCase())
  );

  const COLORS = ['#0d9488', '#0284c7', '#4f46e5', '#7c3aed', '#db2777', '#ea580c', '#eab308', '#16a34a'];

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-nowrap">
        {['analytics', 'doctors', 'patients', 'appointments', 'departments', 'reviews'].map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabClick(tab)}
            className={`px-6 py-3.5 text-sm font-semibold capitalize transition-all border-b-2 -mb-[2px] ${
              activeTab === tab
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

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
          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-6">
              {/* Analytics Cards */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-400">Total Doctors</span>
                    <div className="rounded-lg bg-teal-100 p-2 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400">
                      <User size={20} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-3xl font-bold">{analytics.cards.totalDoctors}</h3>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-400">Total Patients</span>
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                      <Users size={20} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-3xl font-bold">{analytics.cards.totalPatients}</h3>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-400">Today's Appointments</span>
                    <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                      <Calendar size={20} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-3xl font-bold">{analytics.cards.todaysAppointments}</h3>
                  <p className="mt-1 text-xs text-slate-400">Total: {analytics.cards.totalAppointments}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-400">Total Revenue</span>
                    <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                      <DollarSign size={20} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-3xl font-bold">${analytics.cards.revenue}</h3>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Appointment Trends</h4>
                    <TrendingUp className="text-slate-400" size={16} />
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.monthlyStats}>
                        <defs>
                          <linearGradient id="colorAppts" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33415510" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="appointments" stroke="#0d9488" fillOpacity={1} fill="url(#colorAppts)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Revenue Generation</h4>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.monthlyStats}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33415510" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                        <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                          {analytics.monthlyStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Department Doctor Counts */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h4 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Departments Doctor Staffing</h4>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                  {analytics.departmentStats.map((dept, idx) => (
                    <div key={dept.name} className="flex flex-col items-center justify-center p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40">
                      <div className="h-8 w-8 rounded-full flex items-center justify-center text-white mb-2" style={{ backgroundColor: COLORS[idx % COLORS.length] }}>
                        <Plus size={14} />
                      </div>
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 text-center">{dept.name}</p>
                      <p className="text-lg font-bold text-slate-800 dark:text-white mt-1">{dept.count} Dr.</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DOCTORS TAB */}
          {activeTab === 'doctors' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3 w-full sm:w-auto flex-1 max-w-lg">
                  <div className="relative flex-1">
                    <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={16} />
                    <input
                      type="text"
                      placeholder="Search doctor by name..."
                      value={searchDoctor}
                      onChange={(e) => setSearchDoctor(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 bg-white outline-none dark:border-slate-800 dark:bg-slate-900"
                    />
                  </div>
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="py-2 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none dark:border-slate-800 dark:bg-slate-900"
                  >
                    <option value="All">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept._id} value={dept.name}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleAddDoctorClick}
                  className="inline-flex items-center space-x-2 bg-primary-600 text-white rounded-xl py-2 px-4 text-sm font-semibold hover:bg-primary-500 shadow-md transition-all shrink-0"
                >
                  <Plus size={16} />
                  <span>Add Doctor</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-semibold uppercase">
                    <tr>
                      <th className="px-6 py-4">Doctor</th>
                      <th className="px-6 py-4">Department</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredDoctors.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-10 text-center text-slate-400">
                          No doctors found
                        </td>
                      </tr>
                    ) : (
                      filteredDoctors.map((doc) => (
                        <tr key={doc._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="px-6 py-4 flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center font-bold">
                              {`${doc.firstName[0]}${doc.lastName[0]}`}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-white">
                                Dr. {doc.firstName} {doc.lastName}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-300">{doc.department}</td>
                          <td className="px-6 py-4 text-xs font-semibold text-slate-700 dark:text-slate-300">{doc.speciality}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleEditDoctorClick(doc)}
                                className="p-1.5 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteDoctor(doc._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add/Edit Modal */}
              {showDocModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
                  <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-white">
                        {editingDoctor ? 'Edit Doctor Profile' : 'Add New Doctor'}
                      </h3>
                      <button onClick={() => setShowDocModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
                    </div>

                    <form onSubmit={handleDocSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">First Name</label>
                          <input
                            type="text"
                            required
                            value={docForm.firstName}
                            onChange={(e) => setDocForm({ ...docForm, firstName: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-955 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Last Name</label>
                          <input
                            type="text"
                            required
                            value={docForm.lastName}
                            onChange={(e) => setDocForm({ ...docForm, lastName: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-955 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Department</label>
                        <select
                          value={docForm.department}
                          onChange={(e) => setDocForm({ ...docForm, department: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none bg-white text-slate-800 dark:text-slate-200"
                        >
                          {departments.map(dept => (
                            <option key={dept._id} value={dept.name}>{dept.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Speciality</label>
                        <input
                          type="text"
                          required
                          value={docForm.speciality}
                          onChange={(e) => setDocForm({ ...docForm, speciality: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none dark:bg-slate-950"
                          placeholder="e.g. Heart Surgery"
                        />
                      </div>

                      <div className="pt-4 flex justify-end space-x-3">
                        <button
                          type="button"
                          onClick={() => setShowDocModal(false)}
                          className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white"
                        >
                          {editingDoctor ? 'Save Changes' : 'Add Doctor'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PATIENTS TAB */}
          {activeTab === 'patients' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="max-w-md relative flex-1">
                  <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="Search patient by name..."
                    value={searchPatient}
                    onChange={(e) => setSearchPatient(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 bg-white outline-none dark:border-slate-800 dark:bg-slate-900"
                  />
                </div>
                <button
                  onClick={handleAddPatientClick}
                  className="inline-flex items-center space-x-2 bg-primary-600 text-white rounded-xl py-2 px-4 text-sm font-semibold hover:bg-primary-500 shadow-md transition-all shrink-0"
                >
                  <Plus size={16} />
                  <span>Add Patient</span>
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-semibold uppercase">
                    <tr>
                      <th className="px-6 py-4">Patient</th>
                      <th className="px-6 py-4">DOB / Age</th>
                      <th className="px-6 py-4">Gender</th>
                      <th className="px-6 py-4">Blood Group</th>
                      <th className="px-6 py-4">Medical History</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredPatients.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                          No patients registered
                        </td>
                      </tr>
                    ) : (
                      filteredPatients.map((pat) => (
                        <tr key={pat._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="px-6 py-4 flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                              {pat.userId?.avatar ? (
                                <img
                                  src={`http://localhost:5001${pat.userId.avatar}`}
                                  className="h-full w-full object-cover rounded-full"
                                  alt="avatar"
                                  onError={(e) => { e.target.onerror = null; e.target.src = ''; }}
                                />
                              ) : (
                                `${pat.userId?.firstName[0]}${pat.userId?.lastName[0]}`
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-white">
                                {pat.userId?.firstName} {pat.userId?.lastName}
                              </p>
                              <p className="text-xs text-slate-400">{pat.userId?.email} | {pat.userId?.phone}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {pat.dateOfBirth ? (
                              <>
                                <span>{new Date(pat.dateOfBirth).toLocaleDateString()}</span>
                                <span className="block text-[10px] text-slate-400">
                                  Age: {new Date().getFullYear() - new Date(pat.dateOfBirth).getFullYear()}
                                </span>
                              </>
                            ) : (
                              'Not specified'
                            )}
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{pat.gender || 'Not specified'}</td>
                          <td className="px-6 py-4">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                              {pat.bloodGroup || 'N/A'}
                            </span>
                          </td>
                          <td className="px-6 py-4 max-w-xs truncate text-xs">
                            {pat.medicalHistory && pat.medicalHistory.length > 0 ? (
                              <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-400">
                                {pat.medicalHistory.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            ) : (
                              <span className="text-slate-400 italic">None logged</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleEditPatientClick(pat)}
                                className="p-1.5 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDeletePatient(pat._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Patient Add/Edit Modal */}
              {showPatModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
                  <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-white">
                        {editingPatient ? 'Edit Patient Profile' : 'Add New Patient'}
                      </h3>
                      <button onClick={() => setShowPatModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
                    </div>

                    <form onSubmit={handlePatSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">First Name</label>
                          <input
                            type="text"
                            required
                            value={patForm.firstName}
                            onChange={(e) => setPatForm({ ...patForm, firstName: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Last Name</label>
                          <input
                            type="text"
                            required
                            value={patForm.lastName}
                            onChange={(e) => setPatForm({ ...patForm, lastName: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email</label>
                        <input
                          type="email"
                          required
                          disabled={!!editingPatient}
                          value={patForm.email}
                          onChange={(e) => setPatForm({ ...patForm, email: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none disabled:opacity-50"
                        />
                      </div>

                      {!editingPatient && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Password</label>
                          <input
                            type="password"
                            required
                            value={patForm.password}
                            onChange={(e) => setPatForm({ ...patForm, password: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Phone</label>
                          <input
                            type="text"
                            value={patForm.phone}
                            onChange={(e) => setPatForm({ ...patForm, phone: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date of Birth</label>
                          <input
                            type="date"
                            value={patForm.dateOfBirth}
                            onChange={(e) => setPatForm({ ...patForm, dateOfBirth: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Gender</label>
                          <select
                            value={patForm.gender}
                            onChange={(e) => setPatForm({ ...patForm, gender: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none bg-white text-slate-800 dark:text-slate-200"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Blood Group</label>
                          <input
                            type="text"
                            placeholder="e.g. O+, A-"
                            value={patForm.bloodGroup}
                            onChange={(e) => setPatForm({ ...patForm, bloodGroup: e.target.value })}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Address</label>
                        <textarea
                          rows="2"
                          value={patForm.address}
                          onChange={(e) => setPatForm({ ...patForm, address: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Medical Conditions (Comma-separated)</label>
                        <input
                          type="text"
                          placeholder="e.g. Asthma, Penicillin allergy"
                          value={patForm.medicalHistory}
                          onChange={(e) => setPatForm({ ...patForm, medicalHistory: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-855 outline-none"
                        />
                      </div>

                      <div className="pt-4 flex justify-end space-x-3">
                        <button
                          type="button"
                          onClick={() => setShowPatModal(false)}
                          className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white"
                        >
                          {editingPatient ? 'Save Changes' : 'Create Patient'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* APPOINTMENTS TAB */}
          {activeTab === 'appointments' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Manage System Appointments</h3>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-semibold uppercase">
                    <tr>
                      <th className="px-6 py-4">Patient</th>
                      <th className="px-6 py-4">Assigned Doctor</th>
                      <th className="px-6 py-4">Department</th>
                      <th className="px-6 py-4">Date/Time</th>
                      <th className="px-6 py-4">Reason</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-10 text-center text-slate-400">
                          No appointments scheduled in the system.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appt) => (
                        <tr key={appt._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-800 dark:text-white">
                              {appt.patientId?.firstName} {appt.patientId?.lastName}
                            </p>
                            <p className="text-xs text-slate-400">{appt.patientId?.email}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-800 dark:text-white">
                              Dr. {appt.doctorId?.firstName} {appt.doctorId?.lastName}
                            </p>
                            <p className="text-xs text-slate-400">{appt.doctorId?.email}</p>
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-300">{appt.department}</td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col space-y-0.5">
                              <span className="font-semibold text-slate-850 dark:text-slate-300">{appt.date}</span>
                              <span className="text-xs text-slate-400">{appt.time}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400 max-w-[150px] truncate" title={appt.reason}>
                            {appt.reason || <span className="italic text-slate-400">Not specified</span>}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                appt.status === 'Approved'
                                  ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                                  : appt.status === 'Completed'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                  : appt.status === 'Rejected'
                                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300'
                              }`}
                            >
                              {appt.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              {appt.status === 'Pending' && (
                                <>
                                  <button
                                    onClick={() => handleUpdateAppointmentStatus(appt._id, 'Approved')}
                                    className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-750 text-xs font-semibold dark:bg-indigo-950 dark:text-indigo-300"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleUpdateAppointmentStatus(appt._id, 'Rejected')}
                                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-750 text-xs font-semibold dark:bg-rose-950/45 dark:text-rose-300"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              {appt.status === 'Approved' && (
                                <button
                                  onClick={() => handleUpdateAppointmentStatus(appt._id, 'Rejected')}
                                  className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-750 text-xs font-semibold dark:bg-rose-950/45 dark:text-rose-300"
                                >
                                  Cancel
                                </button>
                              )}
                              {appt.status === 'Completed' && (
                                <span className="text-xs text-slate-400 italic font-semibold">Done</span>
                              )}
                              {appt.status === 'Rejected' && (
                                <span className="text-xs text-rose-500 font-semibold">Rejected</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DEPARTMENTS TAB */}
          {activeTab === 'departments' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">All Specialties</h3>
                <button
                  onClick={() => setShowDeptModal(true)}
                  className="inline-flex items-center space-x-2 bg-primary-600 text-white rounded-xl py-2 px-4 text-sm font-semibold hover:bg-primary-500 shadow-md transition-all"
                >
                  <Plus size={16} />
                  <span>Add Department</span>
                </button>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {departments.map((dept) => (
                  <div key={dept._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white flex items-center space-x-2">
                        <span className="text-primary-600 dark:text-primary-400">#</span>
                        <span>{dept.name}</span>
                      </h4>
                      <p className="text-xs text-slate-500 mt-2 line-clamp-2">{dept.description || 'No description provided.'}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteDept(dept._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Dept Modal */}
              {showDeptModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
                  <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-white">Add Department</h3>
                      <button onClick={() => setShowDeptModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
                    </div>

                    <form onSubmit={handleDeptSubmit} className="p-6 space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Department Name</label>
                        <input
                          type="text"
                          required
                          value={deptForm.name}
                          onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-805 outline-none"
                          placeholder="e.g. Cardiology, Neurology"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                        <textarea
                          rows="3"
                          value={deptForm.description}
                          onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-805 outline-none"
                          placeholder="Brief information about clinic conditions treated..."
                        />
                      </div>

                      <div className="pt-4 flex justify-end space-x-3">
                        <button
                          type="button"
                          onClick={() => setShowDeptModal(false)}
                          className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white"
                        >
                          Create Department
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Moderate Doctor Reviews</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reviews.length === 0 ? (
                  <div className="col-span-2 py-10 text-center text-slate-400">
                    No doctor reviews recorded yet
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-slate-800 dark:text-white">
                              {rev.patientId?.firstName} {rev.patientId?.lastName}
                            </span>
                            <span className="text-xs text-slate-400">to</span>
                            <span className="font-semibold text-primary-600 dark:text-primary-400">
                              Dr. {rev.doctorId?.firstName} {rev.doctorId?.lastName}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">{new Date(rev.createdAt).toLocaleString()}</p>
                        </div>

                        <button
                          onClick={() => handleDeleteReview(rev._id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded"
                          title="Delete Review"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <ReviewStars rating={rev.rating} />
                        <p className="text-xs text-slate-600 dark:text-slate-400 italic font-medium">"{rev.comment}"</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
