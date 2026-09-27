import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import DownloadModal from '../../components/specific/DownloadModal';
import { Briefcase, MapPin, DollarSign, Users, Download, Calendar } from 'lucide-react';

const PastJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await adminService.getExpiredJobs();
      // Fetch application counts for each job
      const jobsWithCounts = await Promise.all(
        data.map(async (job) => {
          try {
            const applicants = await adminService.getJobApplicants(job._id);
            return { ...job, applicationsCount: applicants.length };
          } catch (err) {
            return { ...job, applicationsCount: 0 };
          }
        })
      );
      setJobs(jobsWithCounts);
    } catch (err) {
      setError('Failed to fetch expired jobs.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleDownload = (format) => {
    const downloadUrl = `http://localhost:5001/api/admin/jobs/${selectedJobId}/download?format=${format}`;
    window.open(downloadUrl, '_blank');
    setIsModalOpen(false);
  };

  if (loading) return <div>Loading past jobs...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <>
      <DownloadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onDownload={handleDownload}
      />
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Past Jobs</h1>
          <p className="mt-1 text-gray-600">View and download applicant data for expired job postings.</p>
        </div>

        <div className="space-y-4">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div key={job._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">{job.title}</h2>
                    <span className="text-xs font-semibold uppercase px-2 py-1 rounded-full bg-gray-100 text-gray-800">
                      {job.status}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedJobId(job._id);
                      setIsModalOpen(true);
                    }}
                    className="text-sm bg-blue-500 text-white px-3 py-1.5 rounded-md hover:bg-blue-600 transition-colors flex items-center gap-1.5"
                  >
                    <Download size={16}/> Download Applicants
                  </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} className="text-gray-400" />
                    <span>{job.company}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-gray-400" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign size={16} className="text-gray-400" />
                    <span>{job.salaryRange || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-gray-400" />
                    <span>{job.applicationsCount} applications</span>
                  </div>
                </div>
                
                {job.applicationDeadline && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar size={16} className="text-gray-400" />
                    <span>Expired on: {new Date(job.applicationDeadline).toLocaleString()}</span>
                  </div>
                )}
                
                <div>
                  <p className="text-sm"><span className="font-semibold">Eligibility:</span> Min CGPA: {job.eligibility?.minCGPA || 'N/A'}</p>
                  <p className="text-sm"><span className="font-semibold">Branches:</span> {job.eligibility?.eligibleBranches?.join(', ') || 'N/A'}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 bg-white rounded-lg shadow-sm">
              <p className="text-gray-500">No expired jobs found.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PastJobs;

