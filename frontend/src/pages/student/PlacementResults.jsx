import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaChevronDown, FaChevronUp, FaTrophy } from 'react-icons/fa';

const PlacementResults = () => {
    const [placements, setPlacements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedIds, setExpandedIds] = useState([]);

    useEffect(() => {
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
                setError('Failed to fetch placement results');
                setLoading(false);
            }
        };

        fetchPlacements();
    }, []);

    const toggleExpand = (id) => {
        if (expandedIds.includes(id)) {
            setExpandedIds(expandedIds.filter((item) => item !== id));
        } else {
            setExpandedIds([...expandedIds, id]);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center">
                <FaTrophy className="text-yellow-500 mr-3" />
                Placement Results
            </h1>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                </div>
            ) : error ? (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            ) : placements.length === 0 ? (
                <div className="bg-white shadow-md rounded-lg p-8 text-center text-gray-500">
                    <p className="text-xl">No placement results declared yet.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {placements.map((placement) => (
                        <div key={placement._id} className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                            <div
                                className="p-6 cursor-pointer flex justify-between items-center bg-gray-50"
                                onClick={() => toggleExpand(placement._id)}
                            >
                                <div>
                                    <h2 className="text-xl font-bold text-blue-800">{placement.companyName}</h2>
                                    {placement.academicYear && (
                                        <p className="text-sm text-gray-600 mt-1">Academic Year: {placement.academicYear}</p>
                                    )}
                                </div>
                                <div className="flex items-center text-blue-600">
                                    <span className="font-semibold mr-2">{placement.selectedStudents.length} Selected</span>
                                    {expandedIds.includes(placement._id) ? <FaChevronUp /> : <FaChevronDown />}
                                </div>
                            </div>

                            {expandedIds.includes(placement._id) && (
                                <div className="p-6 border-t border-gray-200 bg-white">
                                    <h3 className="font-semibold text-lg mb-4 text-gray-700">Congratulations to the selected students!</h3>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full leading-normal">
                                            <thead>
                                                <tr>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                        Student Name
                                                    </th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                        Branch
                                                    </th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                        Register No.
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {placement.selectedStudents.map((student, idx) => (
                                                    <tr key={idx}>
                                                        <td className="px-5 py-4 border-b border-gray-200 bg-white text-sm">
                                                            <div className="font-medium text-gray-900">{student.studentName}</div>
                                                        </td>
                                                        <td className="px-5 py-4 border-b border-gray-200 bg-white text-sm">
                                                            <div className="text-gray-900">{student.branch || '-'}</div>
                                                        </td>
                                                        <td className="px-5 py-4 border-b border-gray-200 bg-white text-sm">
                                                            <div className="text-gray-900">{student.registerNumber || '-'}</div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PlacementResults;
