import asyncHandler from 'express-async-handler';
import MailLog from '../models/mailLogModel.js';
import Job from '../models/jobModel.js';
import User from '../models/userModel.js';
import { sendJobNotificationEmail, sendEmail } from '../utils/emailService.js';

// @desc    Send job notification emails
// @route   POST /api/mail/send
// @access  Admin only
const sendJobNotification = asyncHandler(async (req, res) => {
  const { jobId, recipientEmails } = req.body;

  if (!jobId || !recipientEmails || !Array.isArray(recipientEmails) || recipientEmails.length === 0) {
    res.status(400);
    throw new Error('Job ID and recipient emails are required');
  }

  // Get job details
  const job = await Job.findById(jobId);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  // Validate email addresses
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const validEmails = recipientEmails.filter(email => emailRegex.test(email.trim()));

  if (validEmails.length === 0) {
    res.status(400);
    throw new Error('No valid email addresses provided');
  }

  // Send emails
  const result = await sendJobNotificationEmail(
    {
      _id: job._id,
      title: job.title,
      company: job.company,
      location: job.location,
      salaryRange: job.salaryRange,
      description: job.description,
      eligibility: job.eligibility,
    },
    validEmails.map(email => email.trim())
  );

  // Log the email attempt
  const mailLog = await MailLog.create({
    jobId: job._id,
    jobTitle: job.title,
    sentFrom: process.env.EMAIL_USER || 'sait85157@gmail.com',
    sentTo: validEmails.map(email => email.trim()),
    status: result.success ? 'Success' : 'Failed',
    errorMessage: result.success ? '' : result.error || 'Unknown error',
  });

  if (result.success) {
    res.status(200).json({
      message: 'Emails sent successfully',
      mailLog,
      recipientsCount: validEmails.length,
    });
  } else {
    res.status(500).json({
      message: 'Failed to send emails',
      mailLog,
      error: result.error,
    });
  }
});

// @desc    Get all student emails
// @route   GET /api/mail/students
// @access  Admin only
const getStudentEmails = asyncHandler(async (req, res) => {
  const students = await User.find({
    role: 'student',
    status: 'approved'
  }).select('email name');

  res.json(students);
});

// @desc    Get mail history
// @route   GET /api/mail/history
// @access  Admin only
const getMailHistory = asyncHandler(async (req, res) => {
  const mailLogs = await MailLog.find()
    .populate('jobId', 'title company')
    .sort({ createdAt: -1 });

  res.json(mailLogs);
});

// @desc    Get mail history by job ID
// @route   GET /api/mail/history/:jobId
// @access  Admin only
const getMailHistoryByJob = asyncHandler(async (req, res) => {
  const mailLogs = await MailLog.find({ jobId: req.params.jobId })
    .sort({ createdAt: -1 });

  res.json(mailLogs);
});

// @desc    Send custom email
// @route   POST /api/mail/custom-send
// @access  Admin only
const sendCustomEmail = asyncHandler(async (req, res) => {
  const { recipients, subject, body } = req.body;

  if (!recipients || !subject || !body) {
    res.status(400);
    throw new Error('Recipients, subject, and body are required');
  }

  let validEmails = [];

  if (recipients === 'ALL') {
    // Fetch all student emails
    const students = await User.find({ role: 'student', status: 'approved' }).select('email');
    validEmails = students.map(student => student.email);
  } else if (Array.isArray(recipients)) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    validEmails = recipients.filter(email => emailRegex.test(email.trim()));
  } else {
    // Single email string
    validEmails = [recipients];
  }

  if (validEmails.length === 0) {
    res.status(400);
    throw new Error('No valid email addresses provided');
  }

  // Send emails using the generic sendEmail function
  // We wrap the body in a simple HTML template
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #333;">Campus Connect Notification</h2>
      <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin-top: 20px;">
        ${body.replace(/\n/g, '<br>')}
      </div>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        Sent from Campus Connect Admin
      </p>
    </div>
  `;

  const result = await sendEmail({
    to: validEmails,
    subject,
    html: htmlContent,
  });

  // Log the email attempt
  const mailLog = await MailLog.create({
    jobId: null, // Custom email, no specific job
    jobTitle: subject, // Store subject as title
    sentFrom: process.env.EMAIL_USER || 'Admin',
    sentTo: validEmails,
    status: result.success ? 'Success' : 'Failed',
    errorMessage: result.success ? '' : result.error || 'Unknown error',
  });

  if (result.success) {
    res.status(200).json({
      message: 'Custom emails sent successfully',
      mailLog,
      recipientsCount: validEmails.length,
    });
  } else {
    res.status(500).json({
      message: 'Failed to send custom emails',
      mailLog,
      error: result.error,
    });
  }
});

export {
  sendJobNotification,
  getStudentEmails,
  getMailHistory,
  getMailHistoryByJob,
  sendCustomEmail,
};

