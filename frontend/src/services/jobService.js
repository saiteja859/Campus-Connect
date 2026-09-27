import axiosInstance from '../api/axiosInstance';

const API_URL = '/api/jobs';

// Fetch all active jobs
const getAllJobs = async () => {
  const response = await axiosInstance.get(API_URL);
  return response.data;
};

// Fetch a single job by its ID
const getJobById = async (id) => {
  const response = await axiosInstance.get(`${API_URL}/${id}`);
  return response.data;
};

// Apply to a job
const applyToJob = async (id, applicationData) => {
  const response = await axiosInstance.post(`${API_URL}/${id}/apply`, applicationData);
  return response.data;
};

// Add a comment to a job
const addComment = async (id, text) => {
  const response = await axiosInstance.post(`${API_URL}/${id}/comments`, { text });
  return response.data;
};

// Create a new job
const createJob = async (jobData) => {
  const response = await axiosInstance.post(API_URL, jobData);
  return response.data;
};

// Update a job
const updateJob = async (id, jobData) => {
  const response = await axiosInstance.put(`${API_URL}/${id}`, jobData);
  return response.data;
};

// Pin/Unpin a comment (Admin only)
const togglePinComment = async (jobId, commentId) => {
  const response = await axiosInstance.patch(`${API_URL}/${jobId}/comments/${commentId}/pin`);
  return response.data;
};

// Delete a comment (Admin only)
const deleteComment = async (jobId, commentId) => {
  const response = await axiosInstance.delete(`${API_URL}/${jobId}/comments/${commentId}`);
  return response.data;
};

const jobService = {
  getAllJobs,
  getJobById,
  applyToJob,
  addComment,
  createJob,
  updateJob,
  togglePinComment,
  deleteComment,
};

export default jobService;