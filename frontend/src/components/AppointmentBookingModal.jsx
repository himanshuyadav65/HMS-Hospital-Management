import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';

const AppointmentBookingModal = ({ isOpen, onClose, selectedDoc, onSuccess }) => {
  const [bookDate, setBookDate] = useState('');
  const [bookTime, setBookTime] = useState('');
  const [bookReason, setBookReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setBookDate('');
      setBookTime('');
      setBookReason('');
      setBookedSlots([]);
    }
  }, [isOpen, selectedDoc]);

  // Fetch booked slots when date is selected
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (!bookDate || !selectedDoc) return;
      setLoadingSlots(true);
      try {
        const res = await API.get('/appointments/booked-slots', {
          params: { doctorId: selectedDoc._id, date: bookDate }
        });
        if (res.data.success) {
          setBookedSlots(res.data.bookedSlots || []);
        }
      } catch (err) {
        console.error('Failed to load booked slots', err);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchBookedSlots();
  }, [bookDate, selectedDoc]);

  if (!isOpen || !selectedDoc) return null;

  const handleDateChange = (e) => {
    const dateVal = e.target.value;
    if (!dateVal) {
      setBookDate('');
      return;
    }

    // Determine the day of the week for the selected date
    const [year, month, day] = dateVal.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday ...
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = weekdays[dayOfWeek];

    const doctorName = selectedDoc.name 
      ? (selectedDoc.name.startsWith('Dr.') ? selectedDoc.name : `Dr. ${selectedDoc.name}`) 
      : 'Dr. Alexander Pierce';
    const doctorAvailableDays = selectedDoc.availableDays?.join(', ') || 'Monday, Wednesday, Friday';

    // Verify if the doctor is available on this day of the week
    if (selectedDoc.availableDays && !selectedDoc.availableDays.includes(dayName)) {
      toast.error(`${doctorName} is only available on ${doctorAvailableDays}`);
      setBookDate('');
      setBookTime('');
      return;
    }

    setBookDate(dateVal);
    setBookTime(''); // Clear any previously selected time slot
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookDate || !bookTime || !bookReason.trim()) {
      return toast.error('Please fill in all required fields');
    }

    setBookingLoading(true);
    try {
      const res = await API.post('/appointments', {
        doctorId: selectedDoc._id,
        date: bookDate,
        timeSlot: bookTime,
        reason: bookReason,
      });

      if (res.data.message) {
        toast.success(res.data.message);
      } else {
        toast.success('Appointment booked successfully!');
      }

      // Refresh patient stats in dashboard
      window.dispatchEvent(new CustomEvent('refreshStats'));

      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Conflict or invalid slot selection');
    } finally {
      setBookingLoading(false);
    }
  };

  const getTodayDateString = () => {
    return new Date().toISOString().split('T')[0];
  };

  const isFormValid = bookDate && bookTime && bookReason.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
          <h3 className="font-bold text-slate-800 dark:text-white">Select Appointment Slot</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xl font-bold"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleConfirmBooking} className="p-6 space-y-4">
          {/* Doctor Info and Availability */}
          <div className="bg-green-50/50 dark:bg-green-950/10 p-3 rounded-lg border border-green-150 dark:border-green-900/20 text-xs text-slate-700 dark:text-slate-300">
            <p className="font-bold text-green-700 dark:text-green-450">Doctor Availability Schedule:</p>
            <p className="mt-0.5">
              Available Days:{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {selectedDoc.availableDays?.join(', ') || 'N/A'}
              </span>
            </p>
          </div>

          {/* Date Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Pick Date
            </label>
            <input
              type="date"
              required
              min={getTodayDateString()}
              value={bookDate}
              onChange={handleDateChange}
              className="bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-green-500 w-full px-3 py-2.5 text-sm rounded-lg border outline-none transition-all focus:border-green-500"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Note: Doctor is only available on weekday(s): {selectedDoc.availableDays?.join(', ')}
            </p>
          </div>

          {/* Time Slots grid */}
          {bookDate && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Available Time Slot {loadingSlots && <span className="text-[10px] text-slate-400 animate-pulse">(checking slots...)</span>}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {selectedDoc.availableTimeSlots?.map((slot) => {
                  const isBooked = bookedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      onClick={() => setBookTime(slot)}
                      className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                        isBooked
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through dark:bg-slate-800 dark:border-slate-700 dark:text-slate-650'
                          : bookTime === slot
                          ? 'bg-green-600 border-green-600 text-white shadow-sm'
                          : 'border-slate-200 hover:border-green-500 hover:bg-green-50/20 text-slate-750 bg-white dark:border-slate-800 dark:text-slate-300 dark:bg-slate-900 dark:hover:bg-slate-800'
                      }`}
                    >
                      {slot} {isBooked && '(Booked)'}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reason Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Reason for Appointment
            </label>
            <textarea
              required
              rows="3"
              placeholder="Describe your symptoms or reason for consulting the doctor..."
              value={bookReason}
              onChange={(e) => setBookReason(e.target.value)}
              className="bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-green-500 w-full px-3 py-2 text-sm rounded-lg border outline-none transition-all focus:border-green-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={bookingLoading || !isFormValid}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-green-600 hover:bg-green-500 text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              {bookingLoading ? (
                <>
                  <div className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  Reserving...
                </>
              ) : (
                'Confirm Appointment'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentBookingModal;
