import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter using Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'sait85157@gmail.com',
      pass: process.env.EMAIL_PASSWORD || 'bhrlceyqcbripngk',
    },
  });
};

// Send job notification email
export const sendJobNotificationEmail = async (jobDetails, recipientEmails, baseUrl = 'http://localhost:5173') => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_USER || 'sait85157@gmail.com',
    to: recipientEmails.join(', '),
    subject: `New Job Opportunity: ${jobDetails.title} at ${jobDetails.company}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">New Job Opportunity</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #333; margin-top: 0;">${jobDetails.title}</h2>
          <p style="color: #666; font-size: 18px; margin: 10px 0;"><strong>Company:</strong> ${jobDetails.company}</p>
          <p style="color: #666; margin: 10px 0;"><strong>Location:</strong> ${jobDetails.location}</p>
          ${jobDetails.salaryRange ? `<p style="color: #666; margin: 10px 0;"><strong>Salary Range:</strong> ${jobDetails.salaryRange}</p>` : ''}
          
          <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Job Description</h3>
            <p style="color: #666; line-height: 1.6;">${jobDetails.description}</p>
          </div>
          
          ${jobDetails.eligibility ? `
            <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #333; margin-top: 0;">Eligibility Requirements</h3>
              ${jobDetails.eligibility.minCGPA ? `<p style="color: #666; margin: 5px 0;"><strong>Minimum CGPA:</strong> ${jobDetails.eligibility.minCGPA}</p>` : ''}
              ${jobDetails.eligibility.eligibleBranches && jobDetails.eligibility.eligibleBranches.length > 0 ?
          `<p style="color: #666; margin: 5px 0;"><strong>Eligible Branches:</strong> ${jobDetails.eligibility.eligibleBranches.join(', ')}</p>` : ''}
            </div>
          ` : ''}
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${baseUrl}/jobs/${jobDetails._id}" 
               style="background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              View Job & Apply
            </a>
          </div>
          
          <p style="color: #999; font-size: 12px; text-align: center; margin-top: 30px;">
            This is an automated notification from Campus Connect Placement Management System.
          </p>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// Send generic email
export const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_USER || 'sait85157@gmail.com',
    to: Array.isArray(to) ? to.join(', ') : to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

