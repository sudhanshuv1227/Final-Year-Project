const express = require('express');
const router = express.Router();
const { sendEmail } = require('../utils/emailService');

// Test email endpoint
router.post('/send-test-email', async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Send a test email
    const emailContent = {
      subject: '✅ Test Email from Personal Finance Manager',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
          <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h1 style="color: #10B981; margin-bottom: 20px;">✅ Email System Working!</h1>
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Hi ${name || 'there'}! 👋
            </p>
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Great news! Your email notification system is configured correctly and working perfectly.
            </p>
            <div style="margin: 30px 0; padding: 20px; background-color: #D1FAE5; border-left: 4px solid #10B981; border-radius: 5px;">
              <p style="color: #065F46; font-weight: bold; margin: 0;">✨ What's Next?</p>
              <ul style="color: #065F46; margin: 10px 0 0 0; padding-left: 20px;">
                <li>Daily transaction reminders will be sent at 9:00 AM</li>
                <li>Overspending alerts will notify you at 6:00 PM</li>
                <li>Budget warnings will arrive at 12:00 PM</li>
                <li>Goal milestone updates will come at 3:00 PM</li>
                <li>Weekly summaries will be sent every Monday at 10:00 AM</li>
              </ul>
            </div>
            <div style="margin-top: 30px; padding: 20px; background-color: #F3F4F6; border-radius: 5px;">
              <p style="color: #374151; font-size: 14px; margin: 0;">
                <strong>Test Details:</strong>
              </p>
              <p style="color: #6B7280; font-size: 14px; margin: 5px 0;">
                📧 Sent to: ${email}<br>
                🕐 Time: ${new Date().toLocaleString()}<br>
                🔧 Status: System Operational
              </p>
            </div>
            <a href="${process.env.FRONTEND_URL}/profile" style="display: inline-block; background-color: #10B981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px;">
              Manage Email Preferences
            </a>
            <p style="color: #6B7280; font-size: 14px; margin-top: 30px;">
              Best regards,<br>
              💰 Personal Finance Manager Team
            </p>
          </div>
        </div>
      `,
    };

    await sendEmail(email, emailContent.subject, emailContent.html);

    res.status(200).json({ 
      success: true, 
      message: `Test email sent successfully to ${email}!`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to send test email', 
      error: error.message 
    });
  }
});

module.exports = router;
