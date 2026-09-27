import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import jobService from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, MapPin, DollarSign, CheckCircle, XCircle, Send, Clock, Building2, Pin } from 'lucide-react';

const JobDetailsPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [applyStatus, setApplyStatus] = useState({ message: '', type: '' });
    const [commentText, setCommentText] = useState(''); // <-- State for new comment input
    const [showApplicationForm, setShowApplicationForm] = useState(false);
    const [customResponses, setCustomResponses] = useState({});
    const [uploading, setUploading] = useState(false);

    const fetchJobDetails = async () => {
        try {
            setLoading(true);
            const data = await jobService.getJobById(id);
            setJob(data);
        } catch (err) {
            setError('Failed to fetch job details.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobDetails();
    }, [id]);

    const handleApply = async (e) => {
        if (e) e.preventDefault();

        // Validate required fields
        if (job.customFields && job.customFields.length > 0) {
            for (const field of job.customFields) {
                if (field.required && !customResponses[field.label]) {
                    alert(`Please answer "${field.label}"`);
                    return;
                }
            }
        }

        setApplyStatus({ message: '', type: '' });
        try {
            // Format responses for backend
            const formattedResponses = Object.keys(customResponses).map(label => ({
                label,
                value: customResponses[label]
            }));

            const response = await jobService.applyToJob(id, { customResponses: formattedResponses });
            setApplyStatus({ message: response.message, type: 'success' });
            setShowApplicationForm(false);
        } catch (err) {
            setApplyStatus({ message: err.response?.data?.message || 'Failed to apply.', type: 'error' });
        }
    };

    const handleInputChange = (label, value) => {
        setCustomResponses(prev => ({
            ...prev,
            [label]: value
        }));
    };

    const handleFileUpload = async (label, file) => {
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        setUploading(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const response = await fetch('http://localhost:5001/api/uploads/file', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });
            const data = await response.json();
            if (response.ok) {
                handleInputChange(label, data.fileUrl);
            } else {
                alert(data.message || 'File upload failed');
            }
        } catch (error) {
            console.error(error);
            alert('File upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return; // Don't post empty comments

        try {
            const newComment = await jobService.addComment(id, commentText);
            // Add the new comment to the job's comments array for instant UI update
            setJob(prevJob => ({
                ...prevJob,
                comments: [...prevJob.comments, newComment]
            }));
            setCommentText(''); // Clear the input field
        } catch (err) {
            alert('Failed to post comment.');
            console.error(err);
        }
    };


    if (loading) return <div>Loading job details...</div>;
    if (error) return <div className="text-red-500">{error}</div>;
    if (!job) return <div>Job not found.</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white p-8 rounded-xl shadow-md">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b pb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">{job.title}</h1>
                        <div className="flex items-center flex-wrap gap-x-6 gap-y-2 text-md text-gray-500 mt-2">
                            <span className="flex items-center gap-1.5"><Briefcase size={16} /> {job.company}</span>
                            <span className="flex items-center gap-1.5"><MapPin size={16} /> {job.location}</span>
                            {job.salaryRange && <span className="flex items-center gap-1.5"><DollarSign size={16} /> {job.salaryRange}</span>}
                        </div>
                    </div>
                    {user?.role === 'student' && (
                        <div className="flex-shrink-0">
                            {job.customFields && job.customFields.length > 0 && !showApplicationForm ? (
                                <button onClick={() => setShowApplicationForm(true)} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors w-full md:w-auto">
                                    Apply Now
                                </button>
                            ) : !showApplicationForm && (
                                <button onClick={handleApply} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors w-full md:w-auto">
                                    Apply Now
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Application Status Message */}
                {applyStatus.message && (
                    <div className={`mt-4 p-3 rounded-md text-sm font-medium flex items-center gap-2 ${applyStatus.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>
                        {applyStatus.type === 'success' ? <CheckCircle size={18} /> : <XCircle size={18} />}
                        {applyStatus.message}
                    </div>
                )}

                {/* Dynamic Application Form */}
                {showApplicationForm && (
                    <div className="mt-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Application Questions</h2>
                        <form onSubmit={handleApply} className="space-y-4">
                            {job.customFields.map((field, index) => (
                                <div key={index}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {field.label} {field.required && <span className="text-red-500">*</span>}
                                    </label>

                                    {['text', 'number', 'email', 'url', 'date'].includes(field.type) && (
                                        <input
                                            type={field.type}
                                            required={field.required}
                                            className="w-full p-2 border rounded-md"
                                            onChange={(e) => handleInputChange(field.label, e.target.value)}
                                        />
                                    )}

                                    {field.type === 'textarea' && (
                                        <textarea
                                            required={field.required}
                                            className="w-full p-2 border rounded-md"
                                            onChange={(e) => handleInputChange(field.label, e.target.value)}
                                        />
                                    )}

                                    {field.type === 'dropdown' && (
                                        <select
                                            required={field.required}
                                            className="w-full p-2 border rounded-md"
                                            onChange={(e) => handleInputChange(field.label, e.target.value)}
                                        >
                                            <option value="">Select...</option>
                                            {field.options?.map((opt, i) => (
                                                <option key={i} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    )}

                                    {field.type === 'radio' && (
                                        <div className="flex flex-col gap-2">
                                            {field.options?.map((opt, i) => (
                                                <label key={i} className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        name={field.label}
                                                        value={opt}
                                                        required={field.required}
                                                        onChange={(e) => handleInputChange(field.label, e.target.value)}
                                                    />
                                                    {opt}
                                                </label>
                                            ))}
                                        </div>
                                    )}

                                    {field.type === 'checkbox' && (
                                        <div className="flex flex-col gap-2">
                                            {field.options?.map((opt, i) => (
                                                <label key={i} className="flex items-center gap-2">
                                                    <input
                                                        type="checkbox"
                                                        value={opt}
                                                        onChange={(e) => {
                                                            const current = customResponses[field.label] || [];
                                                            const updated = e.target.checked
                                                                ? [...current, opt]
                                                                : current.filter(val => val !== opt);
                                                            handleInputChange(field.label, updated);
                                                        }}
                                                    />
                                                    {opt}
                                                </label>
                                            ))}
                                        </div>
                                    )}

                                    {field.type === 'file' && (
                                        <div>
                                            <input
                                                type="file"
                                                required={field.required && !customResponses[field.label]}
                                                className="w-full p-2 border rounded-md bg-white"
                                                onChange={(e) => handleFileUpload(field.label, e.target.files[0])}
                                            />
                                            {uploading && <p className="text-xs text-blue-500 mt-1">Uploading...</p>}
                                            {customResponses[field.label] && <p className="text-xs text-green-600 mt-1">File uploaded!</p>}
                                        </div>
                                    )}
                                </div>
                            ))}

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowApplicationForm(false)}
                                    className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                                >
                                    Submit Application
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Job Description & Eligibility */}
                <div className="mt-6 space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700 mb-2">Job Description</h2>
                        <p className="text-gray-600 whitespace-pre-wrap">{job.description}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700 mb-2">Eligibility</h2>
                        <ul className="list-disc list-inside text-gray-600 space-y-1">
                            <li>Minimum CGPA: {job.eligibility.minCGPA}</li>
                            <li>Eligible Branches: {job.eligibility.eligibleBranches.join(', ')}</li>
                        </ul>
                    </div>
                    {/* Venue and Timing */}
                    {(job.venue || job.timing) && (
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <h2 className="text-xl font-semibold text-gray-700 mb-3">Interview Details</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {job.venue && (
                                    <div className="flex items-start gap-2">
                                        <Building2 className="text-blue-600 mt-1" size={20} />
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Venue</p>
                                            <p className="text-gray-600">{job.venue}</p>
                                        </div>
                                    </div>
                                )}
                                {job.timing && (
                                    <div className="flex items-start gap-2">
                                        <Clock className="text-blue-600 mt-1" size={20} />
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Timing</p>
                                            <p className="text-gray-600">{job.timing}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Discussion Forum Section */}
            <div className="bg-white p-8 rounded-xl shadow-md mt-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Discussion Forum</h2>
                <div className="space-y-4">
                    {/* New Comment Form - Visible to all logged-in users */}
                    <form onSubmit={handleCommentSubmit} className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex-shrink-0"></div>
                        <div className="w-full">
                            <textarea
                                placeholder={user?.role === 'admin' ? "Reply to questions or add information..." : "Ask a question or leave a comment..."}
                                className="w-full p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                            />
                            <button type="submit" className="mt-2 bg-blue-600 text-white px-4 py-1.5 rounded-md font-semibold text-sm hover:bg-blue-700 flex items-center gap-2">
                                <Send size={14} /> {user?.role === 'admin' ? 'Post Reply' : 'Post Comment'}
                            </button>
                        </div>
                    </form>

                    {/* Existing Comments */}
                    {job.comments && job.comments.length > 0 ? (
                        job.comments.map(comment => (
                            <div key={comment._id} className={`flex items-start gap-3 pt-4 border-t ${comment.isPinned ? 'bg-yellow-50 border-yellow-200 rounded-lg p-3' : ''}`}>
                                <div className="w-10 h-10 bg-blue-100 text-blue-600 font-bold rounded-full flex items-center justify-center flex-shrink-0">
                                    {comment.name.charAt(0)}
                                </div>
                                <div className="w-full">
                                    <div className="flex items-center gap-2">
                                        {comment.isPinned && <Pin size={14} className="text-yellow-600" fill="currentColor" />}
                                        <p className="font-semibold text-gray-800">{comment.name}</p>
                                        {comment.user?.role === 'admin' && <span className="text-xs font-semibold uppercase text-white bg-blue-500 px-2 py-0.5 rounded-full">Admin</span>}
                                    </div>
                                    <p className="text-gray-600">{comment.text}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-4">No comments yet. Be the first to ask a question!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default JobDetailsPage;