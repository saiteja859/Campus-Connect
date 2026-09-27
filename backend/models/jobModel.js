import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User', // Reference to the user who made the comment
    },
    name: {
        type: String,
        required: true,
    },
    text: {
        type: String,
        required: true,
    },
    isPinned: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true
});

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    company: {
        type: String,
        required: true,
    },
    location: {
        type: String,
        required: true,
    },
    salaryRange: {
        type: String,
    },
    description: {
        type: String,
        required: true,
    },
    eligibility: {
        minCGPA: {
            type: Number,
            default: 0,
        },
        eligibleBranches: {
            type: [String], // An array of strings, e.g., ["Computer Science", "Electronics"]
            required: true,
        },
    },
    venue: {
        type: String,
    },
    timing: {
        type: String,
    },
    applicationDeadline: {
        type: Date,
    },
    status: {
        type: String,
        enum: ['active', 'closed', 'expired'],
        default: 'active',
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User', // Reference to the admin who posted the job
    },
    comments: [commentSchema], // An array of comments using the schema defined above
    customFields: [{
        label: { type: String, required: true },
        type: {
            type: String,
            required: true,
            enum: ['text', 'number', 'email', 'url', 'dropdown', 'radio', 'checkbox', 'file', 'textarea']
        },
        required: { type: Boolean, default: false },
        options: [String], // For dropdown/radio/checkbox
    }],
}, {
    timestamps: true,
});

const Job = mongoose.model('Job', jobSchema);

export default Job;