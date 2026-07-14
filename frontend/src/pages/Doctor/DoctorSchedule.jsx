import React, { useState, useEffect } from 'react';
import { Clock, Calendar, Check, Plus, Trash2 } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const DoctorSchedule = () => {
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [availableDays, setAvailableDays] = useState([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');

  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const fetchSchedule = async () => {
    setProfileLoading(true);
    try {
      const res = await API.get('/doctors/profile/me');
      if (res.data.success) {
        setAvailableDays(res.data.data.availableDays || []);
        setAvailableTimeSlots(res.data.data.availableTimeSlots || []);
      }
    } catch (err) {
      toast.error('Failed to load availability schedule');
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const handleDayToggle = (day) => {
    if (availableDays.includes(day)) {
      setAvailableDays(availableDays.filter((d) => d !== day));
    } else {
      setAvailableDays([...availableDays, day]);
    }
  };

  const handleAddSlot = (e) => {
    e.preventDefault();
    const formatted = newSlot.trim();
    if (!formatted) return;

    // Validate HH:MM
    const matches = formatted.match(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/);
    if (!matches) {
      return toast.error('Time slot format must be HH:MM (e.g. 09:30 or 14:00)');
    }

    if (availableTimeSlots.includes(formatted)) {
      return toast.error('This time slot is already added');
    }

    setAvailableTimeSlots([...availableTimeSlots, formatted].sort());
    setNewSlot('');
  };

  const handleRemoveSlot = (slot) => {
    setAvailableTimeSlots(availableTimeSlots.filter((s) => s !== slot));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (availableDays.length === 0) {
      return toast.error('Please select at least one available day');
    }
    if (availableTimeSlots.length === 0) {
      return toast.error('Please provide at least one consultation time slot');
    }

    setSaving(true);
    try {
      // Profile PUT accepts availableDays and availableTimeSlots
      const res = await API.put('/doctors/profile', {
        availableDays,
        availableTimeSlots,
      });

      if (res.data.success) {
        toast.success('Availability schedule saved successfully');
        fetchSchedule();
      }
    } catch (err) {
      toast.error('Failed to save availability settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-355">Manage Consultation Availability</h3>

      {profileLoading ? (
        <div className="animate-pulse space-y-6 py-6">
          <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
          <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-8">
          {/* Days Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
              <Calendar size={16} className="text-primary-500" />
              <span>Available Days of the Week</span>
            </h4>
            <hr className="border-slate-100 dark:border-slate-800" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {weekdays.map((day) => {
                const isActive = availableDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`py-2 px-4 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                      isActive
                        ? 'bg-primary-50/50 border-primary-500 text-primary-700 dark:bg-primary-950/20 dark:border-primary-400 dark:text-primary-400'
                        : 'border-slate-200 hover:border-slate-300 text-slate-500 dark:border-slate-800'
                    }`}
                  >
                    <span>{day}</span>
                    {isActive && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slots grid list */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
              <Clock size={16} className="text-primary-500" />
              <span>Consultation Hours Time Slots</span>
            </h4>
            <hr className="border-slate-100 dark:border-slate-800" />

            {/* List active chips */}
            <div className="flex flex-wrap gap-2">
              {availableTimeSlots.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No slots defined yet. Patients won't be able to book.</p>
              ) : (
                availableTimeSlots.map((slot) => (
                  <span
                    key={slot}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-50 border border-slate-200 text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300"
                  >
                    <span>{slot}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(slot)}
                      className="hover:text-rose-500 text-slate-400"
                    >
                      <Trash2 size={12} />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Add new time slot Form */}
            <div className="flex space-x-2 max-w-sm">
              <input
                type="text"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                placeholder="HH:MM (e.g. 09:30, 15:45)"
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white font-mono text-center"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center space-x-1 bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-white rounded-lg px-4 py-2 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                <Plus size={14} />
                <span>Add Slot</span>
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-semibold text-xs shadow-md shadow-primary-600/10 transition-all disabled:opacity-50"
            >
              {saving ? 'Saving schedule...' : 'Save Availability'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default DoctorSchedule;
