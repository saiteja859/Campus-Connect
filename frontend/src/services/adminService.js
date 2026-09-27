import axiosInstance from '../api/axiosInstance';

const API_URL = '/api/admin';

// Get dashboard statistics
const getStats = async () => {
  const response = await axiosInstance.get(`${API_URL}/stats`);
  return response.data;
};

// Get all students
const getAllStudents = async () => {
  const response = await axiosInstance.get(`${API_URL}/students`);
  return response.data;
};



// Approve a student's registration
const approveStudent = async (id) => {
  const response = await axiosInstance.put(`${API_URL}/students/${id}/approve`);
  return response.data;
};

// Delete or reject a student
const deleteStudent = async (id) => {
  const response = await axiosInstance.delete(`${API_URL}/students/${id}`);
  return response.data;
};

// Get all applicants for a specific job
const getJobApplicants = async (jobId) => {
  const response = await axiosInstance.get(`${API_URL}/jobs/${jobId}/applications`);
  return response.data;
};

// Get all jobs for admin (including expired)
const getAllJobsForAdmin = async () => {
  const response = await axiosInstance.get(`${API_URL}/jobs`);
  return response.data;
};

// Get expired jobs only
const getExpiredJobs = async () => {
  const response = await axiosInstance.get(`${API_URL}/jobs/expired`);
  return response.data;
};

// Import students
const importStudents = async (formData) => {
  const response = await axiosInstance.post(`${API_URL}/students/import`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

const adminService = {
  getStats,
  getAllStudents,
  approveStudent,
  deleteStudent,
  getJobApplicants,
  getAllJobsForAdmin,
  getExpiredJobs,
  importStudents,
};

export default adminService;