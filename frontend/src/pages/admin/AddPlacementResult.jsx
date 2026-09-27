import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaTrash, FaPlus, FaSave } from 'react-icons/fa';

const AddPlacementResult = () => {
    const navigate = useNavigate();
    const [companyName, setCompanyName] = useState('');
    const [academicYear, setAcademicYear] = useState('');
    const [selectedStudents, setSelectedStudents] = useState([
        { studentName: '', registerNumber: '', email: '', branch: '' },
    ]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleStudentChange = (index, field, value) => {
        const newStudents = [...selectedStudents];
        newStudents[index][field] = value;
        setSelectedStudents(newStudents);
    };

    const addStudentRow = () => {
        setSelectedStudents([
            ...selectedStudents,
            { studentName: '', registerNumber: '', email: '', branch: '' },
        ]);
    };

    const removeStudentRow = (index) => {
        const newStudents = selectedStudents.filter((_, i) => i !== index);
        setSelectedStudents(newStudents);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                },
                withCredentials: true,
            };

            await axios.post(
                'http://localhost:5001/api/placements',
                {
                    companyName,
                    academicYear,
                    selectedStudents,
                },
                config
            );

            navigate('/admin/placements');
        } catch (err) {
            setError(
                err.response && err.response.data.message
                    ? err.response.data.message
                    : 'Failed to add placement result'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8 text-gray-800">Add Placement Result</h1>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Company Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            placeholder="e.g. Google"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Academic Year
                        </label>
                        <input
                            type="text"
                            value={academicYear}
                            onChange={(e) => setAcademicYear(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            placeholder="e.g. 2023-2024"
                        />
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-700">Selected Students</h2>
                        <button
                            type="button"
                            onClick={addStudentRow}
                            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center"
                        >
                            <FaPlus className="mr-2" /> Add Student
                        </button>
                    </div>

                    {selectedStudents.map((student, index) => (
                        <div key={index} className="flex flex-wrap md:flex-nowrap gap-4 mb-4 items-end border-b pb-4">
                            <div className="w-full md:w-1/4">
                                <label className="block text-gray-700 text-xs font-bold mb-1">
                                    Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={student.studentName}
                                    onChange={(e) => handleStudentChange(index, 'studentName', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    placeholder="Student Name"
                                    required
                                />
                            </div>
                            <div className="w-full md:w-1/4">
                                <label className="block text-gray-700 text-xs font-bold mb-1">
                                    Reg. Number
                                </label>
                                <input
                                    type="text"
                                    value={student.registerNumber}
                                    onChange={(e) => handleStudentChange(index, 'registerNumber', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    placeholder="Register Number"
                                />
                            </div>
                            <div className="w-full md:w-1/4">
                                <label className="block text-gray-700 text-xs font-bold mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={student.email}
                                    onChange={(e) => handleStudentChange(index, 'email', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    placeholder="Email Address"
                                />
                            </div>
                            <div className="w-full md:w-1/4">
                                <label className="block text-gray-700 text-xs font-bold mb-1">
                                    Branch
                                </label>
                                <input
                                    type="text"
                                    value={student.branch}
                                    onChange={(e) => handleStudentChange(index, 'branch', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    placeholder="Branch"
                                />
                            </div>
                            {selectedStudents.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeStudentRow(index)}
                                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-3 rounded focus:outline-none focus:shadow-outline mb-0.5"
                                    title="Remove Student"
                                >
                                    <FaTrash />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className={`bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded focus:outline-none focus:shadow-outline flex items-center ${loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        {loading ? 'Saving...' : (
                            <>
                                <FaSave className="mr-2" /> Save Results
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddPlacementResult;
