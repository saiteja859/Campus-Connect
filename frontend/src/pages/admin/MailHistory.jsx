import React, { useState, useEffect } from 'react';
import mailService from '../../services/mailService';
import { Mail, CheckCircle, XCircle, Calendar, User, Briefcase, Plus, Send } from 'lucide-react';
import { toast } from 'react-toastify';

const MailHistory = () => {
  const [mailLogs, setMailLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [mailData, setMailData] = useState({
    recipientsString: '',
    subject: '',
    body: '',
  });

  // Derived state for suggestions
  const [uniqueRecipients, setUniqueRecipients] = useState([]);

  useEffect(() => {
    fetchMailHistory();
  }, []);

  const fetchMailHistory = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const data = await mailService.getMailHistory();
      setMailLogs(data);

      // Extract unique emails for autocomplete
      // Flatten all sentTo arrays, filter valid emails, and get unique values
      const allRecipients = data.flatMap(log => log.sentTo || []);
      const uniqueDetails = [...new Set(allRecipients)].sort();
      setUniqueRecipients(uniqueDetails);

    } catch (err) {
      setError('Failed to fetch mail history.');
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleSendMail = async (e) => {
    e.preventDefault();
    setSending(true);

    try {
      // Parse recipients string: comma or space separated
      const rawRecipients = mailData.recipientsString;
      let recipients = [];

      if (!rawRecipients || rawRecipients.trim() === '') {
        // If empty, user intent might be ALL? Or maybe we should require input.
        // User said: "just levae the field empty and they can enter mail what ever they want"
        // But also said "dont ask all students are specific".
        // Let's assume emptiness -> manual entry is required, so if empty it's an error OR maybe they want to send to ALL by skipping?
        // Let's treat empty as "ALL" for backward compatibility if desired, OR better, let's treat "All Students" as a specific keyword they can type?
        // Actually, safer to just parse what is there. If empty, error.
        // User Prompt: "just levae the field empty and they can enter mail" -> implies input field is initially empty.
        // If they leave it empty and click send? "dont ask all students are specific just levae the field empty" -> This sentence is tricky.
        // "leave the field empty" -> "don't force a selection".
        // I will assume if they enter nothing, we shouldn't send.
        // But if they type "ALL", we send to all.
        // Let's stick to simple parsing.
        if (rawRecipients.trim() === '') {
          toast.error('Please enter at least one recipient email.');
          setSending(false);
          return;
        }
        recipients = rawRecipients.split(/[\s,]+/).filter(email => email.trim() !== '');
      } else {
        recipients = rawRecipients.split(/[\s,]+/).filter(email => email.trim() !== '');
      }

      // If user typed "ALL" (case insensitive) as one of the recipients, treat whole thing as ALL
      if (recipients.some(r => r.toUpperCase() === 'ALL')) {
        recipients = 'ALL';
      }

      await mailService.sendCustomEmail({
        recipients,
        subject: mailData.subject,
        body: mailData.body,
      });

      toast.success('Email sent successfully!');
      setIsModalOpen(false);
      setMailData({
        recipientsString: '',
        subject: '',
        body: '',
      });
      fetchMailHistory(false); // Refresh list silently
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to send email');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading mail history...</div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Mail History</h1>
          <p className="mt-1 text-gray-600">
            View all email notifications sent to students.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          New Mail
        </button>
      </div>

      {mailLogs.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow text-center">
          <Mail className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600">No mail history found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sent From
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sent To
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {mailLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Briefcase className="text-blue-600" size={18} />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{log.jobTitle}</div>
                          {log.jobId?.company && (
                            <div className="text-xs text-gray-500">{log.jobId.company}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <User className="text-gray-400" size={16} />
                        <span className="text-sm text-gray-700">{log.sentFrom}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-700">
                        {log.sentTo.length > 0 ? (
                          <div>
                            <div className="font-medium mb-1">{log.sentTo.length} recipient(s)</div>
                            <div className="text-xs text-gray-500 max-w-xs truncate">
                              {log.sentTo.slice(0, 3).join(', ')}
                              {log.sentTo.length > 3 && ` +${log.sentTo.length - 3} more`}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400">No recipients</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="text-gray-400" size={16} />
                        <span className="text-sm text-gray-700">{formatDate(log.createdAt)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {log.status === 'Success' ? (
                          <>
                            <CheckCircle className="text-green-600" size={18} />
                            <span className="text-sm font-medium text-green-600">Success</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="text-red-600" size={18} />
                            <span className="text-sm font-medium text-red-600">Failed</span>
                          </>
                        )}
                      </div>
                      {log.status === 'Failed' && log.errorMessage && (
                        <div className="text-xs text-red-500 mt-1 max-w-xs truncate" title={log.errorMessage}>
                          {log.errorMessage}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Compose Mail Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">Compose New Mail</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle size={24} />
              </button>
            </div>

            <form onSubmit={handleSendMail} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To (Recipients)</label>
                <div className="relative">
                  <input
                    type="text"
                    list="recipient-history"
                    value={mailData.recipientsString}
                    onChange={(e) => setMailData({ ...mailData, recipientsString: e.target.value })}
                    className="w-full border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter emails (comma separated) or type 'ALL'"
                  />
                  <datalist id="recipient-history">
                    <option value="ALL">All Students</option>
                    {uniqueRecipients.map((email, idx) => (
                      <option key={idx} value={email} />
                    ))}
                  </datalist>
                </div>
                <p className="text-xs text-gray-500 mt-1">Separate multiple emails with commas.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={mailData.subject}
                  onChange={(e) => setMailData({ ...mailData, subject: e.target.value })}
                  className="w-full border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Important Announcement..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  required
                  rows="6"
                  value={mailData.body}
                  onChange={(e) => setMailData({ ...mailData, body: e.target.value })}
                  className="w-full border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Type your message here..."
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-md flex items-center gap-2 ${sending ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {sending ? 'Sending...' : (
                    <>
                      <Send size={18} /> Send Mail
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MailHistory;
