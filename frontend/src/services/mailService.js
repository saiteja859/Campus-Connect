import axiosInstance from '../api/axiosInstance';

const mailService = {
  // Send job notification emails
  sendJobNotification: async (jobId, recipientEmails) => {
    const response = await axiosInstance.post('/api/mail/send', {
      jobId,
      recipientEmails,
    });
    return response.data;
  },

  // Send custom email
  sendCustomEmail: async (data) => {
    const response = await axiosInstance.post('/api/mail/custom-send', data);
    return response.data;
  },

  // Get all student emails
  getStudentEmails: async () => {
    const response = await axiosInstance.get('/api/mail/students');
    return response.data;
  },

  // Get mail history
  getMailHistory: async () => {
    const response = await axiosInstance.get('/api/mail/history');
    return response.data;
  },

  // Get mail history by job ID
  getMailHistoryByJob: async (jobId) => {
    const response = await axiosInstance.get(`/api/mail/history/${jobId}`);
    return response.data;
  },
};

export default mailService;

