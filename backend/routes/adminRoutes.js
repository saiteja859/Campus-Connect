import express from 'express';
import multer from 'multer';
const router = express.Router();
const upload = multer({ dest: 'uploads/' });
import {
    getDashboardStats,
    getAllStudents,
    approveStudent,
    deleteStudent,
    getJobApplicants,

    downloadApplicantsData,
    importStudents,
} from '../controllers/adminController.js';
import { getExpiredJobs, getAllJobsForAdmin } from '../controllers/jobController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

// All routes in this file are protected and for admins only
router.use(protect);
router.use(admin);

// --- Dashboard Routes ---
router.get('/stats', getDashboardStats);

// --- Student Management Routes ---
router.get('/students', getAllStudents);
router.put('/students/:id/approve', approveStudent);
router.delete('/students/:id', deleteStudent);
router.post('/students/import', upload.single('file'), importStudents);

// --- Job/Application Management Routes ---
router.get('/jobs', getAllJobsForAdmin); // Get all jobs for admin (including expired)
router.get('/jobs/expired', getExpiredJobs); // Get only expired jobs
router.get('/jobs/:id/applications', getJobApplicants);
router.get('/jobs/:id/download', downloadApplicantsData); // <-- ADD THE NEW ROUTE HERE

export default router;