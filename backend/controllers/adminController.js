import asyncHandler from 'express-async-handler';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import User from '../models/userModel.js';
import Job from '../models/jobModel.js';
import Application from '../models/applicationModel.js';

// Public stats endpoint (no authentication required)
const getPublicStats = asyncHandler(async (req, res) => {
    const totalStudents = await User.countDocuments({ role: 'student', status: 'approved' });
    const activeJobs = await Job.countDocuments({ status: 'active' });
    const placedStudents = await User.countDocuments({ role: 'student', 'profile.isPlaced': true });
    const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(0) : 0;
    res.json({ totalStudents, activeJobs, placementRate: `${placementRate}%` });
});

// ... (keep getDashboardStats, getAllStudents, approveStudent, deleteStudent exactly as they are)
const getDashboardStats = asyncHandler(async (req, res) => {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const activeJobs = await Job.countDocuments({ status: 'active' });
    const totalApplications = await Application.countDocuments({});

    // We reverted the isPlaced feature, so for now placementRate is 0 or needs to be calculated differently.
    // Assuming we just go back to what it was before manual stats, which was calculating based on 'profile.isPlaced' (even if it's always 0 now).
    const placedStudents = await User.countDocuments({ role: 'student', 'profile.isPlaced': true });
    const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(0) : 0;

    res.json({ totalStudents, activeJobs, applications: totalApplications, placementRate: `${placementRate}%` });
});

const getAllStudents = asyncHandler(async (req, res) => {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
});
const approveStudent = asyncHandler(async (req, res) => {
    const student = await User.findById(req.params.id);
    if (student && student.role === 'student') {
        student.status = 'approved';
        const updatedStudent = await student.save();
        res.json({ _id: updatedStudent._id, name: updatedStudent.name, email: updatedStudent.email, status: updatedStudent.status });
    } else {
        res.status(404);
        throw new Error('Student not found');
    }
});
const deleteStudent = asyncHandler(async (req, res) => {
    const student = await User.findById(req.params.id);
    if (student && student.role === 'student') {
        await student.deleteOne();
        res.json({ message: 'Student removed' });
    } else {
        res.status(404);
        throw new Error('Student not found');
    }
});
const getJobApplicants = asyncHandler(async (req, res) => {
    const applications = await Application.find({ job: req.params.id });
    if (applications) {
        res.json(applications);
    } else {
        res.status(404);
        throw new Error('Could not find applications for this job');
    }
});

const importStudents = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('Please upload an Excel file');
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(req.file.path);
    const worksheet = workbook.worksheets[0];

    const results = {
        successCount: 0,
        errors: [],
        duplicates: 0,
    };

    let headers = {};
    worksheet.getRow(1).eachCell((cell, colNumber) => {
        headers[cell.value.toString().toLowerCase().trim()] = colNumber;
    });

    const getCol = (names) => {
        for (let name of names) {
            if (headers[name]) return headers[name];
        }
        return null;
    };

    const nameCol = getCol(['name', 'student name']);
    const emailCol = getCol(['email', 'email id', 'primary email', 'gmail']);
    const regNoCol = getCol(['register number', 'roll number', 'reg no', 'rollno', 'register no']);
    const deptCol = getCol(['department', 'dept']);
    const branchCol = getCol(['branch']);
    const yearCol = getCol(['year', 'passing year']);
    const cgpaCol = getCol(['cgpa', 'gpa']);
    const phoneCol = getCol(['phone number', 'phone', 'contact', 'mobile']);
    const dobCol = getCol(['date of birth', 'dob']);
    const backlogsCol = getCol(['number of backlogs', 'backlogs', 'history of arrears']);

    if (!nameCol || !emailCol || !regNoCol) {
        res.status(400);
        throw new Error('Excel file must contain Name, Email, and Register Number columns.');
    }

    for (let i = 2; i <= worksheet.rowCount; i++) {
        const row = worksheet.getRow(i);
        const name = row.getCell(nameCol).value?.toString().trim();
        const email = row.getCell(emailCol).value?.toString().trim();
        const rollNumber = row.getCell(regNoCol).value?.toString().trim();
        
        if (!name || !email || !rollNumber) continue;

        const branch = branchCol ? row.getCell(branchCol).value?.toString().trim() : '';
        const year = yearCol ? parseInt(row.getCell(yearCol).value) : 2026;
        const cgpa = cgpaCol ? parseFloat(row.getCell(cgpaCol).value) : 0;
        const phoneNumber = phoneCol ? row.getCell(phoneCol).value?.toString().trim() : '';
        const dateOfBirthValue = dobCol ? row.getCell(dobCol).value : null;
        let dateOfBirth = null;
        if (dateOfBirthValue) {
            dateOfBirth = new Date(dateOfBirthValue);
        }
        const backlogs = backlogsCol ? parseInt(row.getCell(backlogsCol).value) || 0 : 0;

        const userExists = await User.findOne({ $or: [{ email }, { 'profile.rollNumber': rollNumber }] });
        
        if (userExists) {
            results.duplicates++;
            results.errors.push(`Row ${i}: User with email ${email} or Register Number ${rollNumber} already exists.`);
            continue;
        }

        try {
            const newStudent = new User({
                name,
                email,
                password: rollNumber,
                role: 'student',
                status: 'approved',
                profile: {
                    rollNumber,
                    branch: branch || (deptCol ? row.getCell(deptCol).value?.toString().trim() : ''),
                    year: isNaN(year) ? 2026 : year,
                    cgpa: isNaN(cgpa) ? 0 : cgpa,
                    phoneNumber,
                    dateOfBirth,
                    backlogs: isNaN(backlogs) ? 0 : backlogs
                }
            });
            await newStudent.save();
            results.successCount++;
        } catch (error) {
            results.errors.push(`Row ${i}: Failed to save - ${error.message}`);
        }
    }

    res.json({
        message: 'Import process completed',
        ...results
    });
});


// @desc    Download applicant data for a specific job
// @route   GET /api/admin/jobs/:id/download?format=excel
// @access  Private/Admin
const downloadApplicantsData = asyncHandler(async (req, res) => {
    const { format } = req.query; // Get format from query params (e.g., 'excel' or 'pdf')
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }

    const applications = await Application.find({ job: jobId });
    const fileName = `applicants-${job.title.replace(/\s+/g, '-')}.xlsx`;

    if (format === 'excel') {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Applicants');

        // Define columns
        const columns = [
            { header: 'Name', key: 'name', width: 30 },
            { header: 'Email', key: 'email', width: 30 },
            { header: 'Roll Number', key: 'rollNumber', width: 20 },
            { header: 'Branch', key: 'branch', width: 25 },
            { header: 'CGPA', key: 'cgpa', width: 10 },
            { header: 'Skills', key: 'skills', width: 50 },
        ];

        // Add dynamic columns
        if (job.customFields && job.customFields.length > 0) {
            job.customFields.forEach(field => {
                columns.push({ header: field.label, key: `dynamic_${field.label}`, width: 30 });
            });
        }
        worksheet.columns = columns;

        // Add rows
        applications.forEach(app => {
            const rowData = {
                name: app.applicationProfile.name,
                email: app.applicationProfile.email,
                rollNumber: app.applicationProfile.rollNumber,
                branch: app.applicationProfile.branch,
                cgpa: app.applicationProfile.cgpa,
                skills: app.applicationProfile.skills.join(', '),
            };

            // Populate dynamic values
            if (job.customFields) {
                job.customFields.forEach(field => {
                    const response = app.customResponses?.find(r => r.label === field.label);
                    const val = response ? response.value : '';
                    rowData[`dynamic_${field.label}`] = Array.isArray(val) ? val.join(', ') : val;
                });
            }
            worksheet.addRow(rowData);
        });

        // Set headers to trigger download
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

        // Write to response
        await workbook.xlsx.write(res);
        res.end();

    } else if (format === 'pdf') {
        const pdfDoc = new PDFDocument({ margin: 50 });
        const pdfFileName = `applicants-${job.title.replace(/\s+/g, '-')}.pdf`;

        // Set headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${pdfFileName}"`);

        // Pipe the PDF to the response
        pdfDoc.pipe(res);

        // Add content
        pdfDoc.fontSize(18).text(`Applicants for: ${job.title}`, { align: 'center' });
        pdfDoc.moveDown();

        applications.forEach(app => {
            pdfDoc.fontSize(12).text(`Name: ${app.applicationProfile.name}`, { continued: true });
            pdfDoc.fontSize(12).text(` (CGPA: ${app.applicationProfile.cgpa})`, { align: 'right' });
            pdfDoc.fontSize(10).text(`Email: ${app.applicationProfile.email}`);
            pdfDoc.fontSize(10).text(`Branch: ${app.applicationProfile.branch}`);
            pdfDoc.fontSize(10).text(`Skills: ${app.applicationProfile.skills.join(', ')}`);

            // Add Custom Responses
            if (job.customFields && app.customResponses) {
                pdfDoc.moveDown(0.5);
                job.customFields.forEach(field => {
                    const response = app.customResponses.find(r => r.label === field.label);
                    if (response) {
                        const val = Array.isArray(response.value) ? response.value.join(', ') : response.value;
                        pdfDoc.fontSize(10).text(`${field.label}: ${val}`, { indent: 20 });
                    }
                });
            }

            pdfDoc.moveDown();
        });

        // Finalize the PDF
        pdfDoc.end();
    } else {
        res.status(400);
        throw new Error('Invalid format specified. Use "excel" or "pdf".');
    }
});


export {
    getPublicStats,
    getDashboardStats,
    getAllStudents,
    approveStudent,

    deleteStudent,
    getJobApplicants,
    downloadApplicantsData,
    importStudents,
};