import mongoose from 'mongoose';

const placementResultSchema = mongoose.Schema({
    companyName: {
        type: String,
        required: true,
    },
    academicYear: {
        type: String, // e.g., "2023-2024"
    },
    selectedStudents: [
        {
            studentName: {
                type: String,
                required: true,
            },
            registerNumber: {
                type: String,
            },
            email: {
                type: String,
            },
            branch: {
                type: String,
            },
        },
    ],
}, {
    timestamps: true,
});

const PlacementResult = mongoose.model('PlacementResult', placementResultSchema);

export default PlacementResult;
