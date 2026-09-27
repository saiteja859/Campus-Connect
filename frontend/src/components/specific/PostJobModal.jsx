import React, { useState, useEffect } from 'react';
import { X, Mail, Users, CheckCircle, XCircle, Plus, Trash2 } from 'lucide-react';
import mailService from '../../services/mailService';

// The modal now accepts an 'existingJob' prop
const PostJobModal = ({ isOpen, onClose, onJobPosted, existingJob }) => {
  const [jobDetails, setJobDetails] = useState({
    title: '',
    company: '',
    location: '',
    salaryRange: '',
    description: '',
    minCGPA: '',
    eligibleBranches: '',
    venue: '',
    timing: '',
    applicationDeadline: '',
    customFields: [], // <-- Add customFields state
  });

  // Email notification state
  const [recipientEmails, setRecipientEmails] = useState('');
  const [selectedStudentEmails, setSelectedStudentEmails] = useState([]);
  const [studentEmailsList, setStudentEmailsList] = useState([]);
  const [emailPreview, setEmailPreview] = useState([]);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ type: '', message: '' });
  const [postedJobId, setPostedJobId] = useState(null);

  // Fetch student emails when modal opens
  useEffect(() => {
    if (isOpen && !existingJob) {
      const fetchStudentEmails = async () => {
        try {
          const students = await mailService.getStudentEmails();
          setStudentEmailsList(students);
        } catch (error) {
          console.error('Failed to fetch student emails:', error);
        }
      };
      fetchStudentEmails();
    }
  }, [isOpen, existingJob]);

  // This effect runs when the modal opens or when the job to edit changes
  useEffect(() => {
    if (existingJob) {
      // If we are editing, pre-fill the form with existing job data
      setJobDetails({
        title: existingJob.title || '',
        company: existingJob.company || '',
        location: existingJob.location || '',
        salaryRange: existingJob.salaryRange || '',
        description: existingJob.description || '',
        minCGPA: existingJob.eligibility?.minCGPA || '',
        eligibleBranches: existingJob.eligibility?.eligibleBranches.join(', ') || '',
        venue: existingJob.venue || '',
        timing: existingJob.timing || '',

        applicationDeadline: existingJob.applicationDeadline ? new Date(existingJob.applicationDeadline).toISOString().slice(0, 16) : '',
        customFields: existingJob.customFields || [], // <-- Pre-fill custom fields
      });
    } else {
      // If we are creating a new job, ensure the form is empty
      setJobDetails({
        title: '', company: '', location: '', salaryRange: '',
        description: '', minCGPA: '', eligibleBranches: '',

        venue: '', timing: '', applicationDeadline: '',
        customFields: [], // <-- Reset custom fields
      });
      setRecipientEmails('');
      setSelectedStudentEmails([]);
      setEmailPreview([]);
      setEmailStatus({ type: '', message: '' });
      setPostedJobId(null);
    }
  }, [existingJob, isOpen]);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setJobDetails(prev => ({ ...prev, [name]: value }));
  };

  const handleEmailInputChange = (e) => {
    const value = e.target.value;
    setRecipientEmails(value);
    // Update preview
    const emails = value.split(',').map(email => email.trim()).filter(email => email);
    setEmailPreview(emails);
  };

  const handleStudentEmailToggle = (email) => {
    setSelectedStudentEmails(prev => {
      if (prev.includes(email)) {
        return prev.filter(e => e !== email);
      } else {
        return [...prev, email];
      }
    });
  };

  const handleSelectAllStudents = () => {
    if (selectedStudentEmails.length === studentEmailsList.length) {
      setSelectedStudentEmails([]);
    } else {
      setSelectedStudentEmails(studentEmailsList.map(s => s.email));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalJobDetails = {
      ...jobDetails,
      eligibility: {
        minCGPA: parseFloat(jobDetails.minCGPA),
        eligibleBranches: jobDetails.eligibleBranches.split(',').map(branch => branch.trim()),
      },
      venue: jobDetails.venue,
      timing: jobDetails.timing,
      applicationDeadline: jobDetails.applicationDeadline,
      customFields: jobDetails.customFields, // <-- Include customFields in submission
    };

    try {
      // Post the job first
      const result = await onJobPosted(finalJobDetails, existingJob?._id);

      // If it's a new job (not editing), store the job ID for email sending
      if (!existingJob && result) {
        setPostedJobId(result._id || result.id);
        // Don't close - keep modal open so user can send emails
      } else {
        onClose();
      }
    } catch (error) {
      console.error('Error posting job:', error);
      alert('Failed to save job. Please try again.');
    }
  };

  const handleSendNotification = async () => {
    if (!postedJobId) {
      setEmailStatus({ type: 'error', message: 'Job ID not found' });
      return;
    }

    // Combine manual emails and selected student emails
    const manualEmails = recipientEmails.split(',').map(email => email.trim()).filter(email => email);
    const allRecipients = [...new Set([...manualEmails, ...selectedStudentEmails])];

    if (allRecipients.length === 0) {
      setEmailStatus({ type: 'error', message: 'Please enter at least one recipient email' });
      return;
    }

    setSendingEmail(true);
    setEmailStatus({ type: '', message: '' });

    try {
      const result = await mailService.sendJobNotification(postedJobId, allRecipients);
      setEmailStatus({
        type: 'success',
        message: `Emails sent successfully to ${result.recipientsCount} recipient(s)`
      });
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      setEmailStatus({
        type: 'error',
        message: error.response?.data?.message || 'Failed to send emails. Please try again.'
      });
    } finally {
      setSendingEmail(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 overflow-y-auto">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-6xl my-auto max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          {/* Change title based on whether we are editing or creating */}
          <h2 className="text-2xl font-bold text-gray-800">
            {existingJob ? 'Edit Job' : 'Post New Job'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
            <X size={24} />
          </button>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-6">
          {/* LEFT COLUMN: Post Job Form */}
          <div className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="title" value={jobDetails.title} onChange={handleChange} placeholder="Job Title" required className="p-2 border rounded-md" />
                <input name="company" value={jobDetails.company} onChange={handleChange} placeholder="Company" required className="p-2 border rounded-md" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="location" value={jobDetails.location} onChange={handleChange} placeholder="Location" required className="p-2 border rounded-md" />
                <input name="salaryRange" value={jobDetails.salaryRange} onChange={handleChange} placeholder="Salary Range" className="p-2 border rounded-md" />
              </div>
              <textarea name="description" value={jobDetails.description} onChange={handleChange} placeholder="Job Description..." required className="p-2 border rounded-md w-full h-24"></textarea>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="minCGPA" value={jobDetails.minCGPA} onChange={handleChange} placeholder="Minimum CGPA" type="number" step="0.1" className="p-2 border rounded-md" />
                <input name="eligibleBranches" value={jobDetails.eligibleBranches} onChange={handleChange} placeholder="Eligible Branches (comma-separated)" required className="p-2 border rounded-md" />
              </div>
              {/* Venue and Timing in one box */}
              <div className="p-3 border rounded-md bg-gray-50">
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue & Timing</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input name="venue" value={jobDetails.venue} onChange={handleChange} placeholder="Venue" className="p-2 border rounded-md bg-white" />
                  <input name="timing" value={jobDetails.timing} onChange={handleChange} placeholder="Timing" className="p-2 border rounded-md bg-white" />
                </div>
              </div>
              {/* Application Deadline */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Application Deadline (Date & Time)</label>
                <input
                  name="applicationDeadline"
                  type="datetime-local"
                  value={jobDetails.applicationDeadline}
                  onChange={handleChange}
                  className="p-2 border rounded-md w-full"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Job will automatically close after this date and time</p>
              </div>

              {/* Dynamic Fields Section */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800">Application Questions</h3>
                  <button
                    type="button"
                    onClick={() => setJobDetails(prev => ({
                      ...prev,
                      customFields: [...prev.customFields, { label: '', type: 'text', required: false, options: [] }]
                    }))}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Plus size={16} /> Add Question
                  </button>
                </div>

                <div className="space-y-4">
                  {jobDetails.customFields.map((field, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-md border border-gray-200 relative">
                      <button
                        type="button"
                        onClick={() => setJobDetails(prev => ({
                          ...prev,
                          customFields: prev.customFields.filter((_, i) => i !== index)
                        }))}
                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                        title="Remove Question"
                      >
                        <Trash2 size={16} />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-6">
                        <input
                          placeholder="Question (e.g., Portfolio URL)"
                          value={field.label}
                          onChange={(e) => {
                            const newFields = [...jobDetails.customFields];
                            newFields[index].label = e.target.value;
                            setJobDetails({ ...jobDetails, customFields: newFields });
                          }}
                          className="p-2 border rounded-md text-sm"
                          required
                        />
                        <select
                          value={field.type}
                          onChange={(e) => {
                            const newFields = [...jobDetails.customFields];
                            newFields[index].type = e.target.value;
                            setJobDetails({ ...jobDetails, customFields: newFields });
                          }}
                          className="p-2 border rounded-md text-sm"
                        >
                          <option value="text">Short Text</option>
                          <option value="textarea">Long Text</option>
                          <option value="number">Number</option>
                          <option value="email">Email</option>
                          <option value="url">URL</option>
                          <option value="file">File Upload</option>
                          <option value="dropdown">Dropdown</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="radio">Radio</option>
                        </select>
                      </div>

                      <div className="mt-2 flex items-center gap-4">
                        <label className="flex items-center gap-2 text-sm text-gray-600">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) => {
                              const newFields = [...jobDetails.customFields];
                              newFields[index].required = e.target.checked;
                              setJobDetails({ ...jobDetails, customFields: newFields });
                            }}
                            className="rounded"
                          />
                          Required
                        </label>

                        {['dropdown', 'checkbox', 'radio'].includes(field.type) && (
                          <input
                            placeholder="Options (comma-separated)"
                            value={field.options?.join(', ') || ''}
                            onChange={(e) => {
                              const newFields = [...jobDetails.customFields];
                              newFields[index].options = e.target.value.split(',').map(s => s.trim());
                              setJobDetails({ ...jobDetails, customFields: newFields });
                            }}
                            className="flex-1 p-1 border rounded-md text-sm"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                  {jobDetails.customFields.length === 0 && (
                    <p className="text-sm text-gray-500 italic text-center py-2">No custom questions added.</p>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                  {existingJob ? 'Save Changes' : 'Post Job'}
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT COLUMN: Email Notification Section */}
          {!existingJob && (
            <div className="lg:border-l lg:pl-6 space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Mail className="text-blue-600" size={20} />
                <h3 className="text-lg font-bold text-gray-800">Send Notification</h3>
              </div>

              {/* Manual Email Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Emails (comma-separated)
                </label>
                <textarea
                  value={recipientEmails}
                  onChange={handleEmailInputChange}
                  placeholder="email1@example.com, email2@example.com"
                  className="p-2 border rounded-md w-full h-20"
                />
              </div>

              {/* Student Email Selection */}
              {studentEmailsList.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Select from Students ({studentEmailsList.length} available)
                    </label>
                    <button
                      type="button"
                      onClick={handleSelectAllStudents}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      {selectedStudentEmails.length === studentEmailsList.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                  <div className="border rounded-md p-3 max-h-40 overflow-y-auto">
                    {studentEmailsList.map((student) => (
                      <label key={student._id || student.email} className="flex items-center gap-2 p-2 hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedStudentEmails.includes(student.email)}
                          onChange={() => handleStudentEmailToggle(student.email)}
                          className="rounded"
                        />
                        <span className="text-sm text-gray-700">{student.email}</span>
                        <span className="text-xs text-gray-500">({student.name})</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Email Preview */}
              {(emailPreview.length > 0 || selectedStudentEmails.length > 0) && (
                <div className="mb-4 p-3 bg-gray-50 rounded-md">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Recipients ({[...new Set([...emailPreview, ...selectedStudentEmails])].length}):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[...new Set([...emailPreview, ...selectedStudentEmails])].map((email, index) => (
                      <span key={index} className="text-xs bg-white px-2 py-1 rounded border">
                        {email}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Message */}
              {emailStatus.message && (
                <div className={`mb-4 p-3 rounded-md flex items-center gap-2 ${emailStatus.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}>
                  {emailStatus.type === 'success' ? (
                    <CheckCircle size={20} />
                  ) : (
                    <XCircle size={20} />
                  )}
                  <span className="text-sm">{emailStatus.message}</span>
                </div>
              )}

              {/* Action Button */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSendNotification}
                  disabled={sendingEmail || !postedJobId || ([...new Set([...emailPreview, ...selectedStudentEmails])].length === 0)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {sendingEmail ? 'Sending...' : 'Send Notification'}
                  {!sendingEmail && <Mail size={16} />}
                </button>
              </div>

              {!postedJobId && (
                <p className="text-xs text-gray-500 mt-2">
                  Post the job first to enable email sending
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostJobModal;