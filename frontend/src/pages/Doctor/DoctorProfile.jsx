import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Activity } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const DoctorProfile = () => {
  const { user, updateUserLocal } = useAuth();
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    department: '',
  });

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [changingPwd, setChangingPwd] = useState(false);

  const fetchProfile = async () => {
    setProfileLoading(true);
    try {
      const res = await API.get('/doctors/profile/me');
      if (res.data.success) {
        const { userId, department } = res.data.data;
        setFormData({
          firstName: userId.firstName,
          lastName: userId.lastName,
          department: department || '',
        });
      }
    } catch (err) {
      toast.error('Failed to load profile details');
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/doctors/profile', formData);
      if (res.data.success) {
        toast.success('Profile updated successfully');
        
        // Sync local details
        updateUserLocal({
          firstName: formData.firstName,
          lastName: formData.lastName,
        });

        fetchProfile();
      }
    } catch (err) {
      toast.error('Failed to update profile info');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setChangingPwd(true);
    try {
      const res = await API.put('/auth/change-password', pwdForm);
      if (res.data.success) {
        toast.success('Password changed successfully');
        setPwdForm({ currentPassword: '', newPassword: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-350">Doctor Profile Settings</h3>

      {profileLoading ? (
        <div className="animate-pulse space-y-6 py-6">
          <div className="h-20 w-20 rounded-full bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Info column */}
          <div className="md:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center space-y-4 shadow-sm">
            <div className="h-28 w-28 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-850 text-3xl border border-slate-200 dark:border-slate-800 shadow-inner">
              {formData.firstName[0]}{formData.lastName[0]}
            </div>
            
            <div className="text-center">
              <h4 className="font-bold text-slate-800 dark:text-white">Dr. {formData.firstName} {formData.lastName}</h4>
              <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
              <p className="text-[10px] text-primary-600 dark:text-primary-400 uppercase tracking-wider mt-1.5 font-semibold">{formData.department}</p>
            </div>
          </div>

          {/* Settings forms column */}
          <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">First Name</label>
                  <div className="relative">
                    <User className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={14} />
                    <input
                      type="text"
                      name="firstName"
                      required
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-955 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Last Name</label>
                  <div className="relative">
                    <User className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={14} />
                    <input
                      type="text"
                      name="lastName"
                      required
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-955 dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Speciality / Department</label>
                  <div className="relative">
                    <Activity className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={14} />
                    <input
                      type="text"
                      name="department"
                      disabled
                      value={formData.department}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-100 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 disabled:opacity-80"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-semibold text-xs shadow-md shadow-primary-600/10 transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving changes...' : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password form */}
          <div className="md:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-4">Change Password</h4>
            <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Current Password</label>
                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-955 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">New Password</label>
                <input
                  type="password"
                  required
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-955 dark:text-white"
                />
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={changingPwd}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all disabled:opacity-50"
                >
                  {changingPwd ? 'Updating password...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorProfile;
