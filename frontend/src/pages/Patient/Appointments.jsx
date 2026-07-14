import React, { useState, useEffect } from 'react';
import { Calendar, Clock, XCircle, RefreshCw, Star, MessageSquarePlus, HeartPulse } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import ReviewStars from '../../components/ReviewStars';
import { TableSkeleton } from '../../components/SkeletonLoader';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reschedule state
  const [showReschedModal, setShowReschedModal] = useState(false);
  const [targetAppt, setTargetAppt] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [reschedLoading, setReschedLoading] = useState(false);

  // Review state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [targetDocId, setTargetDocId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await API.get('/appointments');
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load appointments list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        const res = await API.put(`/appointments/${id}/cancel`);
        if (res.data.success) {
          toast.success('Appointment cancelled successfully');
          fetchAppointments();
        }
      } catch (err) {
        toast.error('Failed to cancel appointment');
      }
    }
  };

  const handleOpenReschedule = (appt) => {
    setTargetAppt(appt);
    setNewDate('');
    setNewTime('');
    setShowReschedModal(true);
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!newDate || !newTime) return toast.error('Please pick a date and time slot');

    setReschedLoading(true);
    try {
      const res = await API.put(`/appointments/${targetAppt._id}/reschedule`, {
        date: newDate,
        time: newTime,
      });

      if (res.data.success) {
        toast.success('Appointment rescheduled successfully! Sent to doctor for approval.');
        setShowReschedModal(false);
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Double booking conflict or invalid weekday');
    } finally {
      setReschedLoading(false);
    }
  };

  const handleOpenReview = (docId) => {
    setTargetDocId(docId);
    setRating(5);
    setComment('');
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment) return toast.error('Please enter a comment');

    setReviewLoading(true);
    try {
      const res = await API.post('/reviews', {
        doctorId: targetDocId,
        rating,
        comment,
      });

      if (res.data.success) {
        toast.success('Review submitted successfully!');
        setShowReviewModal(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review submission failed. You may have already reviewed this doctor.');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-350">Appointment History</h3>

      {loading ? (
        <TableSkeleton />
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-850 p-12 text-center text-slate-400 bg-white dark:bg-slate-900">
          No appointment records logged yet
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-semibold uppercase">
              <tr>
                <th className="px-6 py-4">Doctor</th>
                <th className="px-6 py-4">Specialization</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Date / Time</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((appt) => (
                <tr key={appt._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="px-6 py-4 flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-primary-100 text-primary-850 flex items-center justify-center font-bold">
                      {appt.doctorId.avatar ? (
                        <img src={`http://localhost:5001${appt.doctorId.avatar}`} className="h-full w-full object-cover rounded-full" alt="" />
                      ) : (
                        `${appt.doctorId.firstName[0]}${appt.doctorId.lastName[0]}`
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white">
                        Dr. {appt.doctorId.firstName} {appt.doctorId.lastName}
                      </p>
                      <p className="text-xs text-slate-400">{appt.doctorId.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-300">{appt.department}</td>
                  <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400 max-w-[150px] truncate" title={appt.reason}>
                    {appt.reason || <span className="italic text-slate-400">Not specified</span>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col space-y-0.5">
                      <span className="font-semibold text-slate-800 dark:text-slate-350">{appt.date}</span>
                      <span className="text-xs text-slate-400">{appt.time}</span>
                    </div>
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
                      {(appt.status === 'Pending' || appt.status === 'Approved') && (
                        <>
                          <button
                            onClick={() => handleOpenReschedule(appt)}
                            className="inline-flex items-center space-x-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 font-semibold"
                          >
                            <RefreshCw size={12} />
                            <span>Reschedule</span>
                          </button>
                          <button
                            onClick={() => handleCancel(appt._id)}
                            className="inline-flex items-center space-x-1 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 text-xs px-2.5 py-1.5 rounded-lg font-semibold"
                          >
                            <XCircle size={12} />
                            <span>Cancel</span>
                          </button>
                        </>
                      )}

                      {appt.status === 'Completed' && (
                        <button
                          onClick={() => handleOpenReview(appt.doctorId._id)}
                          className="inline-flex items-center space-x-1 bg-primary-50 hover:bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-350 text-xs px-3 py-1.5 rounded-lg font-semibold border border-primary-200/50"
                        >
                          <MessageSquarePlus size={12} />
                          <span>Leave Review</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {showReschedModal && targetAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white">Reschedule Appointment</h3>
              <button onClick={() => setShowReschedModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
            </div>

            <form onSubmit={handleRescheduleSubmit} className="p-6 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-850 text-xs text-slate-500">
                <p>Current appointment details:</p>
                <p className="font-semibold text-slate-700 dark:text-slate-350 mt-1">Date: {targetAppt.date} | Time: {targetAppt.time}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Pick New Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none"
                />
              </div>

              {newDate && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Pick Time Slot</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10:00"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none font-semibold text-center"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Note: Enter a slot that matches your doctor's availability grid (e.g. 09:00, 10:00, 14:00, 15:00)</p>
                </div>
              )}

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowReschedModal(false)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reschedLoading}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white"
                >
                  {reschedLoading ? 'Rescheduling...' : 'Confirm Reschedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REVIEW & RATING LEAVE MODAL */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white">Submit Rating & Review</h3>
              <button onClick={() => setShowReviewModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
            </div>

            <form onSubmit={handleReviewSubmit} className="p-6 space-y-4">
              <div className="flex flex-col items-center space-y-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Leave a Star Rating</label>
                <ReviewStars rating={rating} setRating={setRating} size={28} interactive={true} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Comment</label>
                <textarea
                  rows="4"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none"
                  placeholder="Share details of your consultation experience..."
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white"
                >
                  {reviewLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
