import mongoose from 'mongoose';

const mailLogSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    // required: true, // Allow null for custom emails
  },
  jobTitle: {
    type: String,
    required: true,
  },
  sentFrom: {
    type: String,
    required: true,
  },
  sentTo: {
    type: [String], // Array of email addresses
    required: true,
  },
  status: {
    type: String,
    enum: ['Success', 'Failed'],
    required: true,
  },
  errorMessage: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

const MailLog = mongoose.model('MailLog', mailLogSchema);

export default MailLog;

