import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaTrash, FaEye, FaEyeSlash } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const ManagePlacements = () => {
    const [placements, setPlacements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedIds, setExpandedIds] = useState([]);

    const fetchPlacements = async () => {
        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                },
                withCredentials: true,
            };
            const { data } = await axios.get('http://localhost:5001/api/placements', config);
            setPlacements(data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch placements');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlacements();
    }, []);

    const deletePlacement = async (id) => {
        if (window.confirm('Are you sure you want to delete this placement result?')) {
            try {
                const config = {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    withCredentials: true,
                };
                await axios.delete(`http://localhost:5001/api/placements/${id}`, config);
                setPlacements(placements.filter((placement) => placement._id !== id));
            } catch (err) {
                alert('Failed to delete placement');
            }
        }
    };

    const toggleExpand = (id) => {
        if (expandedIds.includes(id)) {
            setExpandedIds(expandedIds.filter((item) => item !== id));
        } else {
            setExpandedIds([...expandedIds, id]);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Manage Placements</h1>
                <Link
                    to="/admin/placements/add"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                    Add New Result
                </Link>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                </div>
            ) : error ? (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            ) : placements.length === 0 ? (
                <div className="bg-white shadow-md rounded-lg p-6 text-center text-gray-500">
                    No placement results found. Add one to get started.
                </div>
            ) : (
                <div className="bg-white shadow-md rounded-lg overflow-hidden">
                    <table className="min-w-full leading-normal">
                        <thead>
                            <tr>
                                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    Company
                                </th>
                                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    Year
                                </th>
                                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    Selected
                                </th>
                                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {placements.map((placement) => (
                                <React.Fragment key={placement._id}>
                                    <tr>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <p className="text-gray-900 whitespace-no-wrap font-semibold">
                                                {placement.companyName}
                                            </p>
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <p className="text-gray-900 whitespace-no-wrap">
                                                {placement.academicYear || '-'}
                                            </p>
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <button
                                                onClick={() => toggleExpand(placement._id)}
                                                className="text-blue-600 hover:text-blue-900 flex items-center focus:outline-none"
                                            >
                                                {placement.selectedStudents.length} Students
                                                {expandedIds.includes(placement._id) ?
                                                    <FaEyeSlash className="ml-2" /> : <FaEye className="ml-2" />
                                                }
                                            </button>
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm text-right">
                                            <button
                                                onClick={() => deletePlacement(placement._id)}
                                                className="text-red-600 hover:text-red-900 focus:outline-none"
                                                title="Delete"
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                    {expandedIds.includes(placement._id) && (
                                        <tr>
                                            <td colSpan="4" className="px-5 py-3 bg-gray-50 border-b border-gray-200">
                                                <div className="text-sm text-gray-700">
                                                    <h4 className="font-semibold mb-2">Selected Students:</h4>
                                                    <ul className="list-disc pl-5">
                                                        {placement.selectedStudents.map((student, idx) => (
                                                            <li key={idx} className="mb-1">
                                                                <span className="font-medium">{student.studentName}</span>
                                                                {student.branch && <span className="text-gray-500"> ({student.branch})</span>}
                                                                {student.registerNumber && <span className="text-gray-500"> - {student.registerNumber}</span>}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ManagePlacements;
