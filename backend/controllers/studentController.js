import asyncHandler from 'express-async-handler';
import User from '../models/userModel.js';
import Application from '../models/applicationModel.js'; // <-- IMPORT APPLICATION MODEL

// @desc    Get student's own profile
// @route   GET /api/student/profile
// @access  Private/Student
const getMyProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
        res.json(user);
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update student's own profile
// @route   PUT /api/student/profile
// @access  Private/Student
const updateMyProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if (user) {
        const reqPhone = req.body.phoneNumber;
        if (reqPhone && !/^\d{10}$/.test(reqPhone)) {
             res.status(400);
             throw new Error('Phone number must be exactly 10 digits');
        }

        const reqBacklogs = req.body.backlogs !== undefined && req.body.backlogs !== '' ? parseInt(req.body.backlogs) : undefined;
        if (reqBacklogs !== undefined && (isNaN(reqBacklogs) || reqBacklogs < 0)) {
            res.status(400);
            throw new Error('Number of backlogs must be a valid number >= 0');
        }

        let parsedDateOfBirth = undefined;
        if (req.body.dateOfBirth) {
            parsedDateOfBirth = new Date(req.body.dateOfBirth);
            if (isNaN(parsedDateOfBirth.getTime())) {
                res.status(400);
                throw new Error('Invalid date of birth format');
            }
        }

        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.profile.branch = req.body.branch || user.profile.branch;
        user.profile.year = req.body.year || user.profile.year;
        user.profile.cgpa = req.body.cgpa || user.profile.cgpa;
        
        if (reqPhone !== undefined) user.profile.phoneNumber = reqPhone;
        if (reqBacklogs !== undefined) user.profile.backlogs = reqBacklogs;
        if (parsedDateOfBirth !== undefined) user.profile.dateOfBirth = parsedDateOfBirth;

        user.profile.skills = req.body.skills || user.profile.skills;
        user.profile.resume = req.body.resume || user.profile.resume;
        user.profile.projects = req.body.projects || user.profile.projects;
        user.profile.achievements = req.body.achievements || user.profile.achievements;
        const updatedUser = await user.save();
        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            profile: updatedUser.profile,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Get all applications for the logged-in student
// @route   GET /api/student/applications
// @access  Private/Student
const getMyApplications = asyncHandler(async (req, res) => {
    const applications = await Application.find({ student: req.user._id })
        .populate('job', 'title company') // <-- Populate job details
        .sort({ createdAt: -1 }); // Show newest first
    res.json(applications);
});

export {
    getMyProfile,
    updateMyProfile,
    getMyApplications, // <-- Add the new function to exports
};