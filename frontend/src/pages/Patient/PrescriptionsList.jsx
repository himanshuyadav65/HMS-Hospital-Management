import React, { useState, useEffect } from 'react';
import { FileText, Download, User, Stethoscope, FileClock } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { TableSkeleton } from '../../components/SkeletonLoader';

const PrescriptionsList = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const res = await API.get('/prescriptions');
      if (res.data.success) {
        setPrescriptions(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load prescriptions list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleDownloadPDF = async (id, apptDate) => {
    setDownloadingId(id);
    try {
      // Fetch binary array buffer from server with Auth headers
      const res = await API.get(`/prescriptions/${id}/pdf`, {
        responseType: 'blob',
      });

      // Create blob link to download
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Prescription-${apptDate || id}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Prescription PDF downloaded successfully');
    } catch (err) {
      toast.error('Failed to generate prescription PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-350">My Medical Prescriptions</h3>

      {loading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : prescriptions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-850 p-12 text-center text-slate-400 bg-white dark:bg-slate-900">
          No medical prescriptions logged yet
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {prescriptions.map((presc) => (
            <div
              key={presc._id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4"
            >
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/60 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-850 dark:text-white flex items-center">
                      <Stethoscope size={14} className="mr-1.5 text-primary-500" />
                      <span>Dr. {presc.doctorId.firstName} {presc.doctorId.lastName}</span>
                    </h4>
                    <p className="text-xs text-slate-400">Department: {presc.appointmentId?.department}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 text-xs text-slate-500">
                  <div className="flex items-center space-x-1">
                    <FileClock size={14} className="text-slate-450" />
                    <span>Issued: {new Date(presc.date).toLocaleDateString()}</span>
                  </div>

                  <button
                    disabled={downloadingId === presc._id}
                    onClick={() => handleDownloadPDF(presc._id, presc.appointmentId?.date)}
                    className="inline-flex items-center space-x-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded-lg px-3.5 py-2 font-semibold shadow-sm transition-all text-xs disabled:opacity-50"
                  >
                    <Download size={14} />
                    <span>{downloadingId === presc._id ? 'Generating...' : 'Download PDF'}</span>
                  </button>
                </div>
              </div>

              {/* Medicines Table */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Prescribed Medications</p>
                <div className="overflow-hidden border border-slate-100 dark:border-slate-800 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 font-semibold text-slate-700 dark:text-slate-350 border-b border-slate-100 dark:border-slate-800">
                        <th className="px-4 py-2.5">Medicine Name</th>
                        <th className="px-4 py-2.5">Dosage</th>
                        <th className="px-4 py-2.5">Duration</th>
                        <th className="px-4 py-2.5">Instructions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-850">
                      {presc.medicines.map((med, idx) => (
                        <tr key={idx} className="text-slate-655 dark:text-slate-400 hover:bg-slate-50/20">
                          <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">{med.name}</td>
                          <td className="px-4 py-2.5">{med.dosage}</td>
                          <td className="px-4 py-2.5">{med.duration}</td>
                          <td className="px-4 py-2.5 italic text-slate-500 dark:text-slate-450">{med.notes || 'None'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Advice Notes */}
              {presc.additionalNotes && (
                <div className="bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-850 text-xs">
                  <p className="font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Doctor Advice</p>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed italic">"{presc.additionalNotes}"</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrescriptionsList;
