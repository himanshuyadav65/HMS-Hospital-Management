import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  FileText,
  User,
  Plus,
  Trash2,
  Star,
  Activity,
  ChevronRight
} from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { TableSkeleton, CardSkeleton } from '../../components/SkeletonLoader';
import ReviewStars from '../../components/ReviewStars';

const DoctorDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [activeSubTab, setActiveSubTab] = useState('today'); // 'today', 'all', 'reviews'
  
  // Prescription modal state
  const [showPrescModal, setShowPrescModal] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [medicines, setMedicines] = useState([{ name: '', dosage: '1-0-1', duration: '5 days', notes: '' }]);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [submittingPresc, setSubmittingPresc] = useState(false);

  // Patient history view modal state
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyData, setHistoryData] = useState(null);

  // Doctor reviews state
  const [reviews, setReviews] = useState([]);

  const fetchDoctorDashboardData = async () => {
    setLoading(true);
    try {
      const [dbRes, apptsRes, docDetailsRes] = await Promise.all([
        API.get('/doctors/dashboard'),
        API.get('/appointments'),
        API.get('/doctors/profile/me')
      ]);

      if (dbRes.data.success) {
        setDashboardData(dbRes.data.data);
      }
      if (apptsRes.data.success) {
        setAppointments(apptsRes.data.data);
      }

      // Fetch reviews based on Doctor's user profile ID
      if (docDetailsRes.data.success) {
        const docUserId = docDetailsRes.data.data.userId._id;
        const revsRes = await API.get(`/reviews/doctor/${docUserId}`);
        if (revsRes.data.success) {
          setReviews(revsRes.data.data);
        }
      }
    } catch (err) {
      toast.error('Failed to load doctor dashboard stats');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorDashboardData();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await API.put(`/appointments/${id}/status`, { status });
      if (res.data.success) {
        toast.success(`Appointment marked as ${status}`);
        fetchDoctorDashboardData();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  // Prescription Form handlers
  const handleAddMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '1-0-1', duration: '5 days', notes: '' }]);
  };

  const handleRemoveMedicineRow = (index) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedChange = (index, field, value) => {
    const updated = medicines.map((med, i) =>
      i === index ? { ...med, [field]: value } : med
    );
    setMedicines(updated);
  };

  const handleOpenPrescriptionModal = (appt) => {
    setSelectedAppt(appt);
    setMedicines([{ name: '', dosage: '1-0-1', duration: '5 days', notes: '' }]);
    setAdditionalNotes('');
    setShowPrescModal(true);
  };

  const handlePrescSubmit = async (e) => {
    e.preventDefault();
    // Validate rows
    const emptyMed = medicines.some(m => !m.name);
    if (emptyMed) {
      return toast.error('Please enter name for all medicines');
    }

    setSubmittingPresc(true);
    try {
      const res = await API.post('/prescriptions', {
        appointmentId: selectedAppt._id,
        patientId: selectedAppt.patientId._id,
        medicines,
        additionalNotes,
      });

      if (res.data.success) {
        toast.success('Prescription generated & appointment completed');
        setShowPrescModal(false);
        fetchDoctorDashboardData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit prescription');
    } finally {
      setSubmittingPresc(false);
    }
  };

  // View Patient History handler
  const handleOpenPatientHistory = async (patientId) => {
    setShowHistoryModal(true);
    setHistoryLoading(true);
    try {
      const res = await API.get(`/doctors/patients/${patientId}`);
      if (res.data.success) {
        setHistoryData(res.data);
      }
    } catch (err) {
      toast.error('Failed to fetch patient history');
      setShowHistoryModal(false);
    } finally {
      setHistoryLoading(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  
  const todayAppointments = appointments.filter(
    (appt) => appt.date === todayStr && appt.status !== 'Cancelled'
  );

  const pendingAppointments = appointments.filter(
    (appt) => appt.status === 'Pending'
  );

  const historyAppointments = appointments.filter(
    (appt) => appt.status === 'Completed' || appt.status === 'Cancelled'
  );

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
          {dashboardData && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-400">Today's Patients</span>
                  <div className="rounded-lg bg-teal-100 p-2 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400">
                    <User size={20} />
                  </div>
                </div>
                <h3 className="mt-4 text-3xl font-bold">{dashboardData.cards.todaysPatients}</h3>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-400">Pending Appointments</span>
                  <div className="rounded-lg bg-yellow-100 p-2 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400">
                    <Clock size={20} />
                  </div>
                </div>
                <h3 className="mt-4 text-3xl font-bold">{dashboardData.cards.pendingAppointments}</h3>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-400">Completed Sessions</span>
                  <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                    <CheckCircle size={20} />
                  </div>
                </div>
                <h3 className="mt-4 text-3xl font-bold">{dashboardData.cards.completedAppointments}</h3>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-400">Total Earnings</span>
                  <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                    <DollarSign size={20} />
                  </div>
                </div>
                <h3 className="mt-4 text-3xl font-bold">${dashboardData.cards.earnings}</h3>
              </div>
            </div>
          )}

          {/* Sub-tab Selectors */}
          <div className="flex border-b border-slate-200 dark:border-slate-800">
            {[
              { id: 'today', name: `Today's Queue (${todayAppointments.length})` },
              { id: 'pending', name: `Pending Requests (${pendingAppointments.length})` },
              { id: 'all', name: 'All Scheduled Appointments' },
              { id: 'reviews', name: 'Patient Reviews' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-5 py-3 text-sm font-medium transition-all border-b-2 -mb-[2px] ${
                  activeSubTab === tab.id
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>

          {/* TABLE QUEUES */}
          {activeSubTab !== 'reviews' ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-semibold uppercase">
                  <tr>
                    <th className="px-6 py-4">Patient</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Time Slot</th>
                    <th className="px-6 py-4">Reason</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(() => {
                    const activeList =
                      activeSubTab === 'today'
                        ? todayAppointments
                        : activeSubTab === 'pending'
                        ? pendingAppointments
                        : appointments;

                    if (activeList.length === 0) {
                      return (
                        <tr>
                          <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                            No appointments in this category
                          </td>
                        </tr>
                      );
                    }

                    return activeList.map((appt) => (
                      <tr key={appt._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleOpenPatientHistory(appt.patientId._id)}
                            className="flex items-center space-x-3 text-left group"
                          >
                            <div className="h-10 w-10 rounded-full bg-primary-100 text-primary-850 flex items-center justify-center font-bold">
                              {appt.patientId.avatar ? (
                                <img
                                  src={`http://localhost:5001${appt.patientId.avatar}`}
                                  className="h-full w-full object-cover rounded-full"
                                  alt="avatar"
                                  onError={(e) => { e.target.onerror = null; e.target.src = ''; }}
                                />
                              ) : (
                                `${appt.patientId.firstName[0]}${appt.patientId.lastName[0]}`
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 flex items-center">
                                <span>{appt.patientId.firstName} {appt.patientId.lastName}</span>
                              </p>
                              <p className="text-xs text-slate-400">{appt.patientId.phone || appt.patientId.email}</p>
                            </div>
                          </button>
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-300">{appt.date}</td>
                        <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-300">{appt.time}</td>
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
                                  type="button"
                                  onClick={() => handleUpdateStatus(appt._id, 'Approved')}
                                  className="inline-flex items-center space-x-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs px-2.5 py-1.5 rounded-lg font-semibold"
                                >
                                  <CheckCircle size={12} />
                                  <span>Accept</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(appt._id, 'Rejected')}
                                  className="inline-flex items-center space-x-1 bg-rose-50 hover:bg-rose-150 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 text-xs px-2.5 py-1.5 rounded-lg font-semibold"
                                >
                                  <XCircle size={12} />
                                  <span>Reject</span>
                                </button>
                              </>
                            )}

                            {appt.status === 'Approved' && (
                              <button
                                type="button"
                                onClick={() => handleOpenPrescriptionModal(appt)}
                                className="inline-flex items-center space-x-1 bg-primary-600 hover:bg-primary-500 text-white text-xs px-3 py-1.5 rounded-lg font-semibold shadow-sm"
                              >
                                <FileText size={12} />
                                <span>Add Prescription</span>
                              </button>
                            )}

                            {appt.status === 'Completed' && (
                              <span className="text-xs text-emerald-600 font-semibold flex items-center space-x-1">
                                <CheckCircle size={12} />
                                <span>Checked Out</span>
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          ) : (
            /* REVIEWS GRID */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reviews.length === 0 ? (
                <div className="col-span-2 py-10 text-center text-slate-400">
                  No patient reviews received yet
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center font-bold text-xs">
                        {rev.patientId?.avatar ? (
                          <img src={`http://localhost:5001${rev.patientId.avatar}`} className="h-full w-full object-cover rounded-full" alt="" />
                        ) : (
                          `${rev.patientId?.firstName[0]}${rev.patientId?.lastName[0]}`
                        )}
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-slate-800 dark:text-white">
                          {rev.patientId?.firstName} {rev.patientId?.lastName}
                        </h5>
                        <p className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <ReviewStars rating={rev.rating} />
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{rev.comment}"</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* PRESCRIPTION BUILDER MODAL */}
          {showPrescModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
              <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 dark:text-white">Write Prescription</h3>
                  <button onClick={() => setShowPrescModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
                </div>

                <form onSubmit={handlePrescSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between text-xs text-slate-500">
                    <div>
                      <p className="font-semibold text-slate-700 dark:text-slate-350">Patient Details</p>
                      <p className="mt-1">Name: {selectedAppt?.patientId.firstName} {selectedAppt?.patientId.lastName}</p>
                      <p>Email: {selectedAppt?.patientId.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-700 dark:text-slate-350">Appointment Details</p>
                      <p className="mt-1">Date: {selectedAppt?.date}</p>
                      <p>Slot: {selectedAppt?.time}</p>
                    </div>
                  </div>

                  {/* Medicines List */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Medicines</label>
                      <button
                        type="button"
                        onClick={handleAddMedicineRow}
                        className="inline-flex items-center space-x-1 text-xs text-primary-600 dark:text-primary-400 font-semibold"
                      >
                        <Plus size={14} />
                        <span>Add Row</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {medicines.map((med, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center border-b border-slate-100 dark:border-slate-800/60 pb-3 md:border-b-0 md:pb-0">
                          <input
                            type="text"
                            required
                            placeholder="Medicine Name"
                            value={med.name}
                            onChange={(e) => handleMedChange(index, 'name', e.target.value)}
                            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none w-full md:col-span-2"
                          />
                          <input
                            type="text"
                            placeholder="Dosage (e.g. 1-0-1)"
                            value={med.dosage}
                            onChange={(e) => handleMedChange(index, 'dosage', e.target.value)}
                            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none w-full"
                          />
                          <div className="flex items-center space-x-2">
                            <input
                              type="text"
                              placeholder="Duration (e.g. 5 days)"
                              value={med.duration}
                              onChange={(e) => handleMedChange(index, 'duration', e.target.value)}
                              className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none w-full"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveMedicineRow(index)}
                              className="text-slate-400 hover:text-rose-500 disabled:opacity-30"
                              disabled={medicines.length === 1}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <div className="md:col-span-4 mt-1">
                            <input
                              type="text"
                              placeholder="Special instructions / notes (e.g. After meals)"
                              value={med.notes}
                              onChange={(e) => handleMedChange(index, 'notes', e.target.value)}
                              className="px-3 py-1.5 text-[11px] rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none w-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Additional Notes */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Additional Advice / Notes</label>
                    <textarea
                      rows="3"
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none"
                      placeholder="Add general advise, follow-up recommendations, or dietary restrictions..."
                    />
                  </div>

                  <div className="pt-4 flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowPrescModal(false)}
                      className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingPresc}
                      className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white"
                    >
                      {submittingPresc ? 'Submitting...' : 'Submit & Close Case'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* PATIENT HISTORY POPUP MODAL */}
          {showHistoryModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
              <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 dark:text-white">Patient Clinical History</h3>
                  <button onClick={() => setShowHistoryModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
                </div>

                <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                  {historyLoading ? (
                    <div className="space-y-4 py-8">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-3/4"></div>
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-1/2"></div>
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-2/3"></div>
                    </div>
                  ) : historyData ? (
                    <div className="space-y-6">
                      {/* Base Info */}
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-800">
                          {historyData.patient.avatar ? (
                            <img src={`http://localhost:5001${historyData.patient.avatar}`} className="h-full w-full object-cover rounded-full" alt="" />
                          ) : (
                            `${historyData.patient.firstName[0]}${historyData.patient.lastName[0]}`
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-850 dark:text-white">
                            {historyData.patient.firstName} {historyData.patient.lastName}
                          </h4>
                          <p className="text-xs text-slate-400">
                            Gender: {historyData.patient.gender || 'N/A'} | DOB: {historyData.patient.dateOfBirth ? new Date(historyData.patient.dateOfBirth).toLocaleDateString() : 'N/A'}
                          </p>
                          <p className="text-xs text-slate-400">
                            Blood Group: <span className="text-rose-500 font-semibold">{historyData.patient.bloodGroup || 'N/A'}</span>
                          </p>
                        </div>
                      </div>

                      {/* Logged Conditions */}
                      <div className="space-y-2">
                        <h5 className="text-xs font-bold text-slate-500 dark:text-slate-455 uppercase tracking-wider">Logged Medical History</h5>
                        {historyData.patient.medicalHistory.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No medical history logged.</p>
                        ) : (
                          <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                            {historyData.patient.medicalHistory.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Doctor Past Consultations */}
                      <div className="space-y-2">
                        <h5 className="text-xs font-bold text-slate-500 dark:text-slate-455 uppercase tracking-wider">Past Appointments with You</h5>
                        {historyData.appointments.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No past appointments recorded.</p>
                        ) : (
                          <div className="space-y-3">
                            {historyData.appointments.map((appt) => (
                              <div key={appt._id} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl text-xs flex justify-between items-center">
                                <div>
                                  <p className="font-semibold text-slate-700 dark:text-slate-350">{appt.date} at {appt.time}</p>
                                  <p className="text-slate-400 mt-0.5">Department: {appt.department}</p>
                                </div>
                                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-medium">
                                  Completed
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null}

                  <div className="pt-4 flex justify-end">
                    <button
                      onClick={() => setShowHistoryModal(false)}
                      className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-150 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                    >
                      Close Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DoctorDashboard;
