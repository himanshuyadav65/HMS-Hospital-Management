import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Phone, MapPin, Calendar, Heart, Award, Plus, Trash2, Camera } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const PatientProfile = () => {
  const { user, updateUserLocal } = useAuth();
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: '',
    address: '',
    medicalHistory: [],
  });

  const [newHistoryItem, setNewHistoryItem] = useState('');
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [changingPwd, setChangingPwd] = useState(false);

  const fetchProfile = async () => {
    setProfileLoading(true);
    try {
      const res = await API.get('/patients/profile/me');
      if (res.data.success) {
        const { userId, dateOfBirth, gender, bloodGroup, address, medicalHistory } = res.data.data;
        setFormData({
          firstName: userId.firstName,
          lastName: userId.lastName,
          phone: userId.phone || '',
          dateOfBirth: dateOfBirth ? dateOfBirth.split('T')[0] : '',
          gender: gender || 'Male',
          bloodGroup: bloodGroup || '',
          address: address || '',
          medicalHistory: medicalHistory || [],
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

  const handleAddHistory = (e) => {
    e.preventDefault();
    if (!newHistoryItem.trim()) return;
    setFormData({
      ...formData,
      medicalHistory: [...formData.medicalHistory, newHistoryItem.trim()],
    });
    setNewHistoryItem('');
  };

  const handleRemoveHistory = (index) => {
    setFormData({
      ...formData,
      medicalHistory: formData.medicalHistory.filter((_, i) => i !== index),
    });
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.currentPassword.length < 6 || pwdForm.newPassword.length < 6) {
      return toast.error('Passwords must be at least 6 characters long');
    }
    setChangingPwd(true);
    try {
      const res = await API.post('/auth/change-password', pwdForm);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/patient/profile', formData);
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

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadForm = new FormData();
    uploadForm.append('avatar', file);

    setUploading(true);
    try {
      const res = await API.post('/patients/upload-avatar', uploadForm, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        toast.success('Avatar uploaded successfully!');
        
        // Sync local state
        updateUserLocal({ avatar: res.data.filePath });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Avatar upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-350">My Profile Settings</h3>

      {profileLoading ? (
        <div className="animate-pulse space-y-6 py-6">
          <div className="h-20 w-20 rounded-full bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Avatar column */}
          <div className="md:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center space-y-4 shadow-sm">
            <div className="relative group">
              <div className="h-28 w-28 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-850 text-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-inner">
                {user?.avatar ? (
                  <img src={`http://localhost:5001${user.avatar}`} className="h-full w-full object-cover" alt="" />
                ) : (
                  `${formData.firstName[0]}${formData.lastName[0]}`
                )}
              </div>
              <label className="absolute bottom-0 right-0 h-8 w-8 bg-primary-600 hover:bg-primary-500 text-white rounded-full flex items-center justify-center cursor-pointer shadow-md border-2 border-white dark:border-slate-900 transition-transform hover:scale-105">
                <Camera size={14} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
            
            <div className="text-center">
              <h4 className="font-bold text-slate-800 dark:text-white">{formData.firstName} {formData.lastName}</h4>
              <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
              {uploading && <p className="text-[10px] text-primary-500 animate-pulse mt-2">Uploading avatar...</p>}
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
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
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
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={14} />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date of Birth</label>
                  <div className="relative">
                    <Calendar className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={14} />
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Blood Group</label>
                  <div className="relative">
                    <Heart className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={14} />
                    <input
                      type="text"
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                      placeholder="e.g. O+, B-"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Address</label>
                  <div className="relative">
                    <MapPin className="absolute inset-y-0 left-0 pl-3 pt-2.5 flex items-start pointer-events-none text-slate-400" size={14} />
                    <textarea
                      name="address"
                      rows="2"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                      placeholder="Street, City, Zip"
                    />
                  </div>
                </div>
              </div>

              {/* Medical History Tags editor */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Clinical Conditions History</label>
                <div className="flex flex-wrap gap-2">
                  {formData.medicalHistory.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No medical history conditions logged</p>
                  ) : (
                    formData.medicalHistory.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/30"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveHistory(index)}
                          className="hover:bg-rose-100 dark:hover:bg-rose-900 rounded-full p-0.5"
                        >
                          <Trash2 size={10} />
                        </button>
                      </span>
                    ))
                  )}
                </div>
                
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newHistoryItem}
                    onChange={(e) => setNewHistoryItem(e.target.value)}
                    placeholder="Add history item (e.g. Asthma, High BP)"
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddHistory}
                    className="inline-flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-white rounded-lg px-4 py-2 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    <Plus size={14} />
                    <span>Add</span>
                  </button>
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
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">New Password</label>
                <input
                  type="password"
                  required
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={changingPwd || pwdForm.currentPassword.length < 6 || pwdForm.newPassword.length < 6}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all disabled:opacity-50 disabled:bg-slate-300 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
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

export default PatientProfile;
