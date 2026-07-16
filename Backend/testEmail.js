require('dotenv').config();
const { sendEmail, emailTemplates } = require('./utils/emailService');

async function sendTestEmail() {
  const testEmail = 'sudhanshuvm1984@gmail.com';
  
  try {
    console.log('📧 Sending test email to:', testEmail);
    
    // Send a simple test email using the dailyReminder template
    const template = emailTemplates.dailyReminder('Test User');
    
    const result = await sendEmail(testEmail, template);
    
    if (result.success) {
      console.log('✅ Email sent successfully!');
      console.log('📬 Message ID:', result.messageId);
    } else {
      console.log('❌ Failed to send email');
    }
  } catch (error) {
    console.error('❌ Error sending test email:', error.message);
  }
}

sendTestEmail();
