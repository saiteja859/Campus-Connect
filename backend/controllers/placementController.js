import asyncHandler from 'express-async-handler';
import PlacementResult from '../models/placementModel.js';

// @desc    Add a new placement result
// @route   POST /api/placements
// @access  Private/Admin
const addPlacementResult = asyncHandler(async (req, res) => {
    const { companyName, academicYear, selectedStudents } = req.body;

    if (!companyName || !selectedStudents) {
        res.status(400);
        throw new Error('Please provide company name and selected students');
    }

    const placementResult = await PlacementResult.create({
        companyName,
        academicYear,
        selectedStudents,
    });

    res.status(201).json(placementResult);
});

// @desc    Get all placement results
// @route   GET /api/placements
// @access  Private
const getPlacementResults = asyncHandler(async (req, res) => {
    const results = await PlacementResult.find({}).sort({ createdAt: -1 });
    res.json(results);
});

// @desc    Delete a placement result
// @route   DELETE /api/placements/:id
// @access  Private/Admin
const deletePlacementResult = asyncHandler(async (req, res) => {
    const result = await PlacementResult.findById(req.params.id);

    if (result) {
        await result.deleteOne();
        res.json({ message: 'Placement result removed' });
    } else {
        res.status(404);
        throw new Error('Placement result not found');
    }
});

export { addPlacementResult, getPlacementResults, deletePlacementResult };
