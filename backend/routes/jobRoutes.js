import express from 'express';
const router = express.Router();
import {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob,
    applyToJob,
    addJobComment,
    togglePinComment,
    deleteComment,
} from '../controllers/jobController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

// Get all active jobs (accessible to all logged-in users)
router.get('/', protect, getAllJobs);

// Create a new job (Admin only)
router.post('/', protect, admin, createJob);

// Apply to a job (Student only) - Must come before /:id
router.post('/:id/apply', protect, applyToJob);

// Add a comment to a job (All logged-in users) - Must come before /:id
router.post('/:id/comments', protect, addJobComment);

// Pin/Unpin a comment (Admin only) - Must come before /:id
router.patch('/:id/comments/:commentId/pin', protect, admin, togglePinComment);

// Delete a comment (Admin only) - Must come before /:id
router.delete('/:id/comments/:commentId', protect, admin, deleteComment);

// Get a single job by ID (accessible to all logged-in users) - Must come after specific routes
router.get('/:id', protect, getJobById);

// Update a job (Admin only)
router.put('/:id', protect, admin, updateJob);

// Delete a job (Admin only)
router.delete('/:id', protect, admin, deleteJob);

export default router;