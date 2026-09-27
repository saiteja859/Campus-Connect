import React, { useState, useEffect } from 'react';
import { X, Send, Pin, Trash2 } from 'lucide-react';
import jobService from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';

const DiscussionModal = ({ isOpen, onClose, jobId, jobTitle }) => {
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState('');

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const data = await jobService.getJobById(jobId);
      setJob(data);
    } catch (err) {
      setError('Failed to fetch discussion.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && jobId) {
      fetchJobDetails();
    }
  }, [isOpen, jobId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const newComment = await jobService.addComment(jobId, commentText);
      setJob(prevJob => ({
        ...prevJob,
        comments: [...prevJob.comments, newComment]
      }));
      setCommentText('');
    } catch (err) {
      alert('Failed to post comment.');
      console.error(err);
    }
  };

  const handlePinComment = async (commentId) => {
    try {
      const updatedComment = await jobService.togglePinComment(jobId, commentId);
      setJob(prevJob => {
        const updatedComments = prevJob.comments.map(comment =>
          comment._id === commentId ? updatedComment : comment
        ).sort((a, b) => {
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        return { ...prevJob, comments: updatedComments };
      });
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to pin/unpin comment.';
      alert(errorMessage);
      console.error('Pin comment error:', err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await jobService.deleteComment(jobId, commentId);
      setJob(prevJob => ({
        ...prevJob,
        comments: prevJob.comments.filter(comment => comment._id !== commentId)
      }));
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete comment.';
      alert(errorMessage);
      console.error('Delete comment error:', err);
    }
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div>Loading discussion...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-red-500">{error}</div>
          <button onClick={onClose} className="mt-4 px-4 py-2 bg-gray-200 rounded-md">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 overflow-y-auto">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-4xl my-auto max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Discussion Forum</h2>
            <p className="text-sm text-gray-600 mt-1">{jobTitle}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          {/* New Comment Form */}
          <form onSubmit={handleCommentSubmit} className="flex items-start gap-3 pb-4 border-b">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 font-bold rounded-full flex items-center justify-center flex-shrink-0">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="w-full">
              <textarea 
                placeholder="Reply to questions or add information..." 
                className="w-full p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
              />
              <button type="submit" className="mt-2 bg-blue-600 text-white px-4 py-1.5 rounded-md font-semibold text-sm hover:bg-blue-700 flex items-center gap-2">
                <Send size={14}/> Post Reply
              </button>
            </div>
          </form>

          {/* Existing Comments */}
          {job?.comments && job.comments.length > 0 ? (
            <div className="space-y-4">
              {job.comments.map(comment => (
                <div key={comment._id} className={`flex items-start gap-3 p-4 border rounded-lg ${comment.isPinned ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50'}`}>
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 font-bold rounded-full flex items-center justify-center flex-shrink-0">
                    {comment.name?.charAt(0) || 'U'}
                  </div>
                  <div className="w-full flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {comment.isPinned && <Pin size={14} className="text-yellow-600" fill="currentColor" />}
                        <p className="font-semibold text-gray-800">{comment.name}</p>
                        {comment.user?.role === 'admin' && (
                          <span className="text-xs font-semibold uppercase text-white bg-blue-500 px-2 py-0.5 rounded-full">Admin</span>
                        )}
                        <span className="text-xs text-gray-500">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {/* Only show pin/delete buttons for admins */}
                      {user?.role === 'admin' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handlePinComment(comment._id)}
                            className="text-gray-500 hover:text-yellow-600 transition-colors"
                            title={comment.isPinned ? 'Unpin comment' : 'Pin comment'}
                          >
                            <Pin size={16} className={comment.isPinned ? 'text-yellow-600' : ''} fill={comment.isPinned ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            onClick={() => handleDeleteComment(comment._id)}
                            className="text-gray-500 hover:text-red-600 transition-colors"
                            title="Delete comment"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-gray-700">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No comments yet. Start the discussion!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscussionModal;

