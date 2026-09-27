import express from 'express';
const router = express.Router();
import {
  sendJobNotification,
  getStudentEmails,
  getMailHistory,
  getMailHistoryByJob,
  sendCustomEmail, // Import new controller
} from '../controllers/mailController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

// All routes require admin authentication
router.post('/send', protect, admin, sendJobNotification);
router.post('/custom-send', protect, admin, sendCustomEmail); // Add new route
router.get('/students', protect, admin, getStudentEmails);
router.get('/history', protect, admin, getMailHistory);
router.get('/history/:jobId', protect, admin, getMailHistoryByJob);

export default router;

