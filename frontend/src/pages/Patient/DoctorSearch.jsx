import React, { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { CardSkeleton } from '../../components/SkeletonLoader';
import AppointmentBookingModal from '../../components/AppointmentBookingModal';
import SearchFilters from '../../components/SearchFilters';

const getInitials = (name) => {
  if (!name) return 'DR';
  const parts = name.replace('Dr. ', '').split(' ').filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const DoctorSearch = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [nameFilter, setNameFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState('');

  // Selected Doctor Detail view
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [docReviews, setDocReviews] = useState([]);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Booking details
  const [showBookModal, setShowBookModal] = useState(false);

  const fetchFiltersAndDoctors = async () => {
    setLoading(true);
    try {
      const [docsRes, deptsRes] = await Promise.all([
        API.get('/doctors'),
        API.get('/departments')
      ]);
      if (docsRes.data.success) setDoctors(docsRes.data.data);
      if (deptsRes.data.success) setDepartments(deptsRes.data.data);
    } catch (err) {
      toast.error('Failed to load doctor listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersAndDoctors();
  }, []);

  const handleApplyFilters = async () => {
    setLoading(true);
    try {
      const params = {};
      if (nameFilter) params.name = nameFilter;
      if (deptFilter !== 'All') params.department = deptFilter;
      if (availFilter) params.availability = availFilter;

      const res = await API.get('/doctors', { params });
      if (res.data.success) {
        setDoctors(res.data.data);
      }
    } catch (err) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setNameFilter('');
    setDeptFilter('All');
    setAvailFilter('');
    fetchFiltersAndDoctors();
  };

  const handleOpenDetails = async (doc) => {
    try {
      const res = await API.get(`/doctors/${doc._id}`);
      if (res.data.success) {
        setSelectedDoc(res.data.data);
        setDocReviews(res.data.reviews || []);
        setShowDetailModal(true);
      }
    } catch (err) {
      toast.error('Failed to fetch doctor details');
    }
  };



  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar Filter Panel */}
      <SearchFilters
        nameFilter={nameFilter}
        setNameFilter={setNameFilter}
        deptFilter={deptFilter}
        setDeptFilter={setDeptFilter}
        availFilter={availFilter}
        setAvailFilter={setAvailFilter}
        departments={departments}
        weekdays={weekdays}
        handleApplyFilters={handleApplyFilters}
        handleResetFilters={handleResetFilters}
      />

      {/* Main Doctor Grid */}
      <div className="lg:col-span-3 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-350">
          Available Doctors ({doctors.length})
        </h3>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-850 p-12 text-center text-slate-400 bg-white dark:bg-slate-900">
            No doctors match your search filters
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {doctors.map((doc) => {
              const displayName = doc.name ? (doc.name.startsWith('Dr.') ? doc.name : `Dr. ${doc.name}`) : 'Dr. Not Available';
              const departmentDisplay = doc.department || 'Not Available';
              const specializationDisplay = doc.specialization || 'Not Available';
              const initials = getInitials(doc.name);

              return (
                <div
                  key={doc._id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between hover:shadow-md transition-all space-y-4"
                >
                  <div className="flex items-start space-x-4 animate-fade-in">
                    {doc.image ? (
                      <img
                        src={doc.image}
                        alt={displayName}
                        className="h-14 w-14 rounded-full object-cover shrink-0 border border-slate-100 dark:border-slate-800 transition-all hover:scale-105"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    
                    <div
                      className={`h-14 w-14 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-850 text-lg shrink-0 ${
                        doc.image ? 'hidden' : ''
                      }`}
                    >
                      {initials}
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-800 dark:text-white transition-colors hover:text-primary-600">
                        {displayName}
                      </h4>
                      <p className="text-xs text-primary-600 dark:text-primary-400 font-semibold">
                        {departmentDisplay} - {specializationDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex items-center justify-end">
                    <button
                      onClick={() => handleOpenDetails(doc)}
                      className="inline-flex items-center space-x-1 bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-200 text-xs px-3.5 py-2 rounded-lg font-semibold transition-all hover:translate-x-0.5"
                    >
                      <span>View Profile & Book</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DOCTOR DETAIL & REVIEW MODAL */}
      {showDetailModal && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white">Doctor Profile Details</h3>
              <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="flex items-center space-x-4">
                {selectedDoc.image ? (
                  <img
                    src={selectedDoc.image}
                    alt={selectedDoc.name || 'Doctor'}
                    className="h-16 w-16 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                
                <div
                  className={`h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-850 text-xl shrink-0 ${
                    selectedDoc.image ? 'hidden' : ''
                  }`}
                >
                  {getInitials(selectedDoc.name)}
                </div>
                
                <div>
                  <h4 className="font-extrabold text-slate-850 dark:text-white">
                    {selectedDoc.name ? (selectedDoc.name.startsWith('Dr.') ? selectedDoc.name : `Dr. ${selectedDoc.name}`) : 'Dr. Not Available'}
                  </h4>
                  <p className="text-xs text-primary-600 dark:text-primary-400 font-semibold">
                    {selectedDoc.department || 'Not Available'} - {selectedDoc.specialization || 'Not Available'}
                  </p>
                </div>
              </div>

              {/* Availability days / schedule info */}
              <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-150 dark:border-slate-800/60 py-4 text-xs">
                <div>
                  <h5 className="font-bold text-slate-500 uppercase tracking-wider mb-1">Available Days</h5>
                  <p className="text-slate-700 dark:text-slate-350">{selectedDoc.availableDays.join(', ')}</p>
                </div>
                <div>
                  <h5 className="font-bold text-slate-500 uppercase tracking-wider mb-1">Consultation Slots</h5>
                  <p className="text-slate-700 dark:text-slate-350">{selectedDoc.availableTimeSlots.join(', ')}</p>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Patient Reviews ({docReviews.length})</h5>
                {docReviews.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No reviews recorded yet for this doctor.</p>
                ) : (
                  <div className="space-y-3">
                    {docReviews.map((rev) => (
                      <div key={rev._id} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-semibold text-slate-800 dark:text-white">
                            {rev.patientId.firstName} {rev.patientId.lastName}
                          </span>
                          <span className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{rev.comment}"</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                >
                  Close
                </button>
                <button
                  onClick={() => setShowBookModal(true)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BOOKING FLOW MODAL */}
      <AppointmentBookingModal
        isOpen={showBookModal}
        onClose={() => setShowBookModal(false)}
        selectedDoc={selectedDoc}
        onSuccess={() => {
          setShowDetailModal(false);
          fetchFiltersAndDoctors();
        }}
      />
    </div>
  );
};

export default DoctorSearch;
