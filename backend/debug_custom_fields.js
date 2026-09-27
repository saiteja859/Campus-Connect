import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Job from './models/jobModel.js';
import Application from './models/applicationModel.js';
import connectDB from './config/db.js';
import fs from 'fs';

dotenv.config({ path: 'backend/.env' });

const logFile = 'backend/debug_output.txt';
// Clear file
fs.writeFileSync(logFile, '');

const log = (msg) => {
    console.log(msg);
    fs.appendFileSync(logFile, (typeof msg === 'object' ? JSON.stringify(msg, null, 2) : msg) + '\n');
};

const debug = async () => {
    try {
        await connectDB();

        // Find a job with custom fields and applications
        const jobs = await Job.find({ "customFields.0": { $exists: true } });

        let targetJob = null;
        let applications = [];

        for (const j of jobs) {
            const count = await Application.countDocuments({ job: j._id });
            if (count > 0) {
                targetJob = j;
                applications = await Application.find({ job: j._id }).limit(2);
                break;
            }
        }

        if (!targetJob) {
            log("No jobs with custom fields AND applications found.");
            process.exit();
        }

        const job = targetJob;
        log(`Job: ${job.title} (${job._id})`);
        log("Job Custom Fields definition:");
        log(job.customFields);

        if (applications.length === 0) {
            log("No applications found for this job.");
        } else {
            log(`Found ${applications.length} applications.`);
            applications.forEach((app, i) => {
                log(`\nApplication ${i + 1} (${app._id}):`);
                log("App Custom Responses:");
                log(app.customResponses);

                // Test the matching logic from controller
                job.customFields.forEach(field => {
                    const response = app.customResponses?.find(r => r.label === field.label);
                    log(`Matching field '${field.label}':`);
                    if (response) {
                        log(` - MATCH FOUND: ${JSON.stringify(response)}`);
                    } else {
                        log(` - NO MATCH FOUND`);
                    }
                });
            });
        }
    } catch (e) {
        log(e);
    }

    process.exit();
};

debug();
