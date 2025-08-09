const functions = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

admin.initializeApp();

// Create a nodemailer transport
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send email to admins when a new report is created
exports.onNewReport = functions.firestore
  .document('reports/{reportId}')
  .onCreate(async (snap, context) => {
    const report = snap.data();
    const admins = await getAdminEmails();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: admins.join(','),
      subject: `New Report: ${report.title}`,
      html: `
        <h2>New Report Submitted</h2>
        <p><strong>Title:</strong> ${report.title}</p>
        <p><strong>Type:</strong> ${report.type}</p>
        <p><strong>Category:</strong> ${report.category}</p>
        <p><strong>Priority:</strong> ${report.priority}</p>
        <p><strong>Description:</strong> ${report.description}</p>
        <p><strong>Submitted By:</strong> ${report.submittedBy?.email || report.contactEmail}</p>
        <p><a href="${process.env.APP_URL}/admin/reports">View in Dashboard</a></p>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log('New report notification email sent successfully');
    } catch (error) {
      console.error('Error sending email:', error);
    }
  });

// Send email to user when their report status changes
exports.onReportUpdate = functions.firestore
  .document('reports/{reportId}')
  .onUpdate(async (change, context) => {
    const newData = change.after.data();
    const previousData = change.before.data();

    // Only send email if status has changed
    if (newData.status === previousData.status) return;

    const userEmail = newData.submittedBy?.email || newData.contactEmail;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: `Report Status Update: ${newData.title}`,
      html: `
        <h2>Your Report Status Has Been Updated</h2>
        <p><strong>Title:</strong> ${newData.title}</p>
        <p><strong>New Status:</strong> ${newData.status}</p>
        ${newData.adminNote ? `<p><strong>Admin Note:</strong> ${newData.adminNote}</p>` : ''}
        <p><a href="${process.env.APP_URL}/report-issue">View Your Report</a></p>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log('Status update notification email sent successfully');
    } catch (error) {
      console.error('Error sending email:', error);
    }
  });

// Helper function to get admin emails
async function getAdminEmails() {
  const adminSnapshot = await admin.firestore()
    .collection('users')
    .where('isAdmin', '==', true)
    .get();

  return adminSnapshot.docs.map(doc => doc.data().email);
} 