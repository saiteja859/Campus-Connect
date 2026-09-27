import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { CheckCircle, XCircle, Clock, Upload } from 'lucide-react';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllStudents();
      setStudents(data);
    } catch (err) {
      setError('Failed to fetch students.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleApprove = async (id) => {
    try {
      await adminService.approveStudent(id);
      // Update the student's status locally for instant UI feedback
      setStudents(students.map(s => s._id === id ? { ...s, status: 'approved' } : s));
    } catch (err) {
      alert('Failed to approve student.');
    }
  };

  const handleReject = async (id) => {
    if (window.confirm('Are you sure you want to reject and delete this student registration?')) {
      try {
        await adminService.deleteStudent(id);
        // Remove the student from the list locally for instant UI feedback
        setStudents(students.filter(s => s._id !== id));
      } catch (err) {
        alert('Failed to reject student.');
      }
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!importFile) return;
    
    setImporting(true);
    setImportResult(null);
    try {
      const formData = new FormData();
      formData.append('file', importFile);
      const res = await adminService.importStudents(formData);
      setImportResult(res);
      fetchStudents(); // refresh list
    } catch (err) {
      setImportResult({ error: err.response?.data?.message || err.message });
    } finally {
      setImporting(false);
    }
  };

  const filteredStudents = students.filter(student => {
    const term = searchTerm.toLowerCase();
    return (
      student.name.toLowerCase().includes(term) ||
      student.email.toLowerCase().includes(term) ||
      (student.profile?.rollNumber && student.profile.rollNumber.toLowerCase().includes(term)) ||
      (student.profile?.branch && student.profile.branch.toLowerCase().includes(term))
    );
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="bg-green-100 text-green-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-full">Approved</span>;
      case 'pending':
        return <span className="bg-yellow-100 text-yellow-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-full">Pending</span>;
      case 'rejected':
        return <span className="bg-red-100 text-red-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-full">Rejected</span>;
      default:
        return <span className="bg-gray-100 text-gray-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-full">{status}</span>;
    }
  };

  if (loading) return <div>Loading students...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Student Management</h1>
          <p className="mt-1 text-gray-600">Manage student registrations and profiles.</p>
        </div>
        <button 
          onClick={() => {
            setShowImportModal(true);
            setImportResult(null);
            setImportFile(null);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm"
        >
          <Upload size={18} />
          Bulk Import
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="mb-4">
          <input 
            type="text" 
            placeholder="Search by Name, Email, Reg No, or Dept..." 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <ul className="divide-y divide-gray-200">
          {filteredStudents.length === 0 ? (
            <li className="p-4 text-center text-gray-500">No students found.</li>
          ) : (
            filteredStudents.map((student) => (
              <li key={student._id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 space-y-3 md:space-y-0 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 font-bold rounded-full flex items-center justify-center shrink-0">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{student.name}</p>
                    <p className="text-sm text-gray-500">
                      {student.email} &bull; {student.profile?.rollNumber || 'No Reg No'} &bull; {student.profile?.branch || 'No Branch'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Phone: <span className="font-medium text-gray-500">{student.profile?.phoneNumber || 'N/A'}</span> &bull; 
                      DOB: <span className="font-medium text-gray-500">{student.profile?.dateOfBirth ? new Date(student.profile.dateOfBirth).toLocaleDateString() : 'N/A'}</span> &bull; 
                      Backlogs: <span className="font-medium text-gray-500">{student.profile?.backlogs || 0}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto mt-3 md:mt-0">
                  {getStatusBadge(student.status)}
                  {student.status === 'pending' && (
                    <>
                      <button onClick={() => handleApprove(student._id)} className="flex items-center gap-1 text-sm bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 transition-colors">
                        <CheckCircle size={16} /> Approve
                      </button>
                      <button onClick={() => handleReject(student._id)} className="flex items-center gap-1 text-sm bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition-colors">
                        <XCircle size={16} /> Reject
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg transform transition-all">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Bulk Import Students</h2>
            <p className="text-sm text-gray-500 mb-6">Upload an Excel (.xlsx) or CSV file. The file must contain columns for Name, Email, and Register Number.</p>
            
            <form onSubmit={handleImport}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select File</label>
                <input 
                  type="file" 
                  accept=".xlsx, .xls, .csv" 
                  onChange={(e) => setImportFile(e.target.files[0])}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors border border-gray-200 rounded p-1"
                  required
                />
              </div>
              
              {importResult && (
                <div className={`mb-6 p-4 rounded-lg text-sm border ${importResult.error ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                  {importResult.error ? (
                    <div className="flex items-start gap-2">
                      <XCircle className="shrink-0 mt-0.5" size={18} />
                      <p>{importResult.error}</p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="text-green-600" size={18} />
                        <p className="font-semibold text-base">{importResult.message}</p>
                      </div>
                      <div className="ml-6 space-y-1 text-gray-700">
                        <p>Successfully imported: <span className="font-bold text-green-600">{importResult.successCount || 0}</span></p>
                        <p>Duplicates ignored: <span className="font-bold text-yellow-600">{importResult.duplicates || 0}</span></p>
                      </div>
                      {importResult.errors && importResult.errors.length > 0 && (
                        <div className="mt-4 ml-6 max-h-32 overflow-y-auto w-full text-xs bg-white p-3 border rounded shadow-inner">
                           {importResult.errors.map((err, i) => <p key={i} className="text-red-500 mb-1 last:mb-0 border-b last:border-0 pb-1 last:pb-0 font-mono">{err}</p>)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2 border-t mt-4">
                <button 
                  type="button" 
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors font-medium"
                >
                  Close
                </button>
                <button 
                  type="submit" 
                  disabled={!importFile || importing}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium flex items-center gap-2"
                >
                  {importing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Importing...
                    </>
                  ) : 'Start Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageStudents;