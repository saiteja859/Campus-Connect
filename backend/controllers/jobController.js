import asyncHandler from 'express-async-handler';
import Job from '../models/jobModel.js';
import User from '../models/userModel.js';
import Application from '../models/applicationModel.js';

// @desc    Check and close expired jobs
const checkAndCloseExpiredJobs = asyncHandler(async () => {
    const now = new Date();
    await Job.updateMany(
        {
            status: 'active',
            applicationDeadline: { $lt: now }
        },
        {
            status: 'expired'
        }
    );
});

// @desc    Create a new job
const createJob = asyncHandler(async (req, res) => {
    const { title, company, location, salaryRange, description, eligibility, venue, timing, applicationDeadline } = req.body;
    const job = new Job({
        title,
        company,
        location,
        salaryRange,
        description,
        eligibility,
        venue,
        timing,
        timing,
        applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : null,
        postedBy: req.user._id,
        customFields: req.body.customFields || [] // <-- Add customFields here
    });
    const createdJob = await job.save();
    res.status(201).json(createdJob);
});

// @desc    Get all active jobs (for students - excludes expired)
const getAllJobs = asyncHandler(async (req, res) => {
    // First, check and close any expired jobs
    await checkAndCloseExpiredJobs();
    // Return only active jobs (not expired or closed)
    const jobs = await Job.find({ status: 'active' }).sort({ createdAt: -1 });
    res.json(jobs);
});

// @desc    Get all jobs including expired (for admins)
const getAllJobsForAdmin = asyncHandler(async (req, res) => {
    // First, check and close any expired jobs
    await checkAndCloseExpiredJobs();
    // Return all jobs except deleted ones
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
});

// @desc    Get expired jobs only (for admins)
const getExpiredJobs = asyncHandler(async (req, res) => {
    // First, check and close any expired jobs
    await checkAndCloseExpiredJobs();
    const jobs = await Job.find({ status: 'expired' }).sort({ createdAt: -1 });
    res.json(jobs);
});

// @desc    Get a single job by ID (This is our new, working version)
const getJobById = asyncHandler(async (req, res) => {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        res.status(400);
        throw new Error('Invalid Job ID format');
    }
    const job = await Job.findById(req.params.id);
    if (job) {
        // Manually and safely populate user data for comments
        const populatedComments = await Promise.all(
            job.comments.map(async (comment) => {
                const user = await User.findById(comment.user).select('name role');
                if (user) {
                    return { ...comment.toObject(), user: { name: user.name, role: user.role } };
                }
                return { ...comment.toObject(), user: { name: 'Deleted User', role: 'student' } };
            })
        );
        // Sort comments: pinned first, then by creation date
        populatedComments.sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
        const jobObject = job.toObject();
        jobObject.comments = populatedComments;
        res.json(jobObject);
    } else {
        res.status(404);
        throw new Error('Job not found with that ID');
    }
});

// @desc    Update a job
const updateJob = asyncHandler(async (req, res) => {
    const { title, company, location, salaryRange, description, eligibility, status, venue, timing, applicationDeadline } = req.body;
    const job = await Job.findById(req.params.id);
    if (job) {
        job.title = title || job.title;
        job.company = company || job.company;
        job.location = location || job.location;
        job.salaryRange = salaryRange || job.salaryRange;
        job.description = description || job.description;
        job.eligibility = eligibility || job.eligibility;
        job.status = status || job.status;
        if (venue !== undefined) job.venue = venue;
        if (timing !== undefined) job.timing = timing;
        if (timing !== undefined) job.timing = timing;
        if (applicationDeadline !== undefined) job.applicationDeadline = applicationDeadline ? new Date(applicationDeadline) : null;
        if (req.body.customFields !== undefined) job.customFields = req.body.customFields; // <-- Add this line
        const updatedJob = await job.save();
        res.json(updatedJob);
    } else {
        res.status(404);
        throw new Error('Job not found');
    }
});

// @desc    Delete a job
const deleteJob = asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (job) {
        await job.deleteOne();
        await Application.deleteMany({ job: req.params.id });
        res.json({ message: 'Job removed' });
    } else {
        res.status(404);
        throw new Error('Job not found');
    }
});

// @desc    Apply for a job
const applyToJob = asyncHandler(async (req, res) => {
    // First, check and close any expired jobs
    await checkAndCloseExpiredJobs();

    const job = await Job.findById(req.params.id);
    const student = await User.findById(req.user._id);
    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }
    if (job.status !== 'active') {
        res.status(400);
        throw new Error('This job is no longer accepting applications');
    }
    const alreadyApplied = await Application.findOne({ job: job._id, student: student._id });
    if (alreadyApplied) {
        res.status(400);
        throw new Error('You have already applied for this job');
    }
    if (student.profile.cgpa < job.eligibility.minCGPA) {
        res.status(400);
        throw new Error(`Your CGPA (${student.profile.cgpa}) is below the required minimum of ${job.eligibility.minCGPA}`);
    }
    if (!job.eligibility.eligibleBranches.includes(student.profile.branch)) {
        res.status(400);
        throw new Error(`Your branch (${student.profile.branch}) is not eligible for this job`);
    }
    console.log("Applying to job:", job.title);
    console.log("Custom Responses received:", JSON.stringify(req.body.customResponses, null, 2));

    const application = await Application.create({
        job: job._id,
        student: student._id,
        applicationProfile: {
            name: student.name,
            email: student.email,
            rollNumber: student.profile.rollNumber,
            branch: student.profile.branch,
            year: student.profile.year,
            cgpa: student.profile.cgpa,
            skills: student.profile.skills,
            skills: student.profile.skills,
            resume: student.profile.resume,
        },
        customResponses: req.body.customResponses || [] // <-- Add customResponses here
    });
    res.status(201).json({ message: 'Applied successfully', application });
});

// @desc    Add a comment to a job's discussion forum
const addJobComment = asyncHandler(async (req, res) => {
    const { text } = req.body;
    const job = await Job.findById(req.params.id);
    if (job) {
        const comment = { text, name: req.user.name, user: req.user._id };
        job.comments.push(comment);
        await job.save();
        const newComment = job.comments[job.comments.length - 1];
        const populatedComment = {
            ...newComment.toObject(),
            user: { _id: req.user._id, name: req.user.name, role: req.user.role }
        };
        res.status(201).json(populatedComment);
    } else {
        res.status(404);
        throw new Error('Job not found');
    }
});

// @desc    Pin/Unpin a comment (Admin only)
const togglePinComment = asyncHandler(async (req, res) => {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        res.status(400);
        throw new Error('Invalid Job ID format');
    }
    if (!req.params.commentId.match(/^[0-9a-fA-F]{24}$/)) {
        res.status(400);
        throw new Error('Invalid Comment ID format');
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }

    // Try to find comment by ID - use both methods for compatibility
    let comment = job.comments.id(req.params.commentId);
    if (!comment) {
        // Fallback: find by string comparison
        comment = job.comments.find(c => c._id.toString() === req.params.commentId);
    }

    if (!comment) {
        res.status(404);
        throw new Error('Comment not found');
    }

    comment.isPinned = !comment.isPinned;
    await job.save();

    // Manually populate user data for the comment
    const user = await User.findById(comment.user).select('name role');
    const populatedComment = {
        ...comment.toObject(),
        user: user ? { name: user.name, role: user.role } : { name: 'Deleted User', role: 'student' }
    };
    res.json(populatedComment);
});

// @desc    Delete a comment (Admin only)
const deleteComment = asyncHandler(async (req, res) => {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        res.status(400);
        throw new Error('Invalid Job ID format');
    }
    if (!req.params.commentId.match(/^[0-9a-fA-F]{24}$/)) {
        res.status(400);
        throw new Error('Invalid Comment ID format');
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }

    // Try to find comment by ID - use both methods for compatibility
    let comment = job.comments.id(req.params.commentId);
    if (!comment) {
        // Fallback: find by string comparison
        comment = job.comments.find(c => c._id.toString() === req.params.commentId);
    }

    if (!comment) {
        res.status(404);
        throw new Error('Comment not found');
    }

    // Use pull with the comment ID
    job.comments.pull(req.params.commentId);
    await job.save();
    res.json({ message: 'Comment deleted successfully' });
});

export {
    createJob,
    getAllJobs,
    getAllJobsForAdmin,
    getExpiredJobs,
    getJobById,
    updateJob,
    deleteJob,
    applyToJob,
    addJobComment,
    togglePinComment,
    deleteComment,
    checkAndCloseExpiredJobs,
};