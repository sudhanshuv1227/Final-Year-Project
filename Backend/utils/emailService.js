const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD?.replace(/\s/g, ''), // Remove any spaces from app password
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Email templates
const emailTemplates = {
  dailyReminder: (userName) => ({
    subject: '💰 Daily Finance Update Reminder',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h1 style="color: #3B82F6; margin-bottom: 20px;">👋 Hi ${userName}!</h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            It's time to update your daily transactions! Keep your finances in check by logging today's expenses.
          </p>
          <div style="margin: 30px 0; padding: 20px; background-color: #EFF6FF; border-left: 4px solid #3B82F6; border-radius: 5px;">
            <p style="color: #1E40AF; font-weight: bold; margin: 0;">📝 Quick Tip:</p>
            <p style="color: #1E40AF; margin: 10px 0 0 0;">Regular tracking helps you stay on budget and achieve your financial goals faster!</p>
          </div>
          <a href="${process.env.FRONTEND_URL}/transactions" style="display: inline-block; background-color: #3B82F6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px;">
            Add Transaction Now
          </a>
          <p style="color: #6B7280; font-size: 14px; margin-top: 30px;">
            Best regards,<br>
            Your Finance Manager Team
          </p>
        </div>
      </div>
    `,
  }),

  overspendingAlert: (userName, income, expenses, difference, currencySymbol) => ({
    subject: '⚠️ Overspending Alert - Take Action Now!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h1 style="color: #EF4444; margin-bottom: 20px;">⚠️ Overspending Alert!</h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Hi ${userName}, we noticed your expenses have exceeded your income this month.
          </p>
          <div style="margin: 30px 0; padding: 20px; background-color: #FEF2F2; border-left: 4px solid #EF4444; border-radius: 5px;">
            <p style="color: #991B1B; font-weight: bold; margin: 0 0 15px 0;">📊 Financial Summary:</p>
            <table style="width: 100%; color: #991B1B;">
              <tr>
                <td style="padding: 5px 0;">Income:</td>
                <td style="text-align: right; font-weight: bold;">${currencySymbol}${income.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0;">Expenses:</td>
                <td style="text-align: right; font-weight: bold;">${currencySymbol}${expenses.toFixed(2)}</td>
              </tr>
              <tr style="border-top: 2px solid #FCA5A5;">
                <td style="padding: 10px 0; font-weight: bold;">Overspending:</td>
                <td style="text-align: right; font-weight: bold; color: #DC2626;">${currencySymbol}${difference.toFixed(2)}</td>
              </tr>
            </table>
          </div>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            💡 <strong>Suggestions:</strong> Review your budgets, cut unnecessary expenses, or consider additional income sources.
          </p>
          <a href="${process.env.FRONTEND_URL}/budgets" style="display: inline-block; background-color: #EF4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px;">
            Review Budgets
          </a>
        </div>
      </div>
    `,
  }),

  budgetLimitWarning: (userName, budgetName, spent, limit, percentage, currencySymbol) => ({
    subject: `🔔 Budget Alert: ${budgetName} at ${percentage}%`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h1 style="color: #F59E0B; margin-bottom: 20px;">🔔 Budget Warning</h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Hi ${userName}, your <strong>${budgetName}</strong> budget is at <strong>${percentage}%</strong>!
          </p>
          <div style="margin: 30px 0; padding: 20px; background-color: #FFFBEB; border-left: 4px solid #F59E0B; border-radius: 5px;">
            <p style="color: #92400E; font-weight: bold; margin: 0 0 10px 0;">Budget Status:</p>
            <div style="background-color: #FEF3C7; border-radius: 10px; height: 20px; overflow: hidden; margin-bottom: 10px;">
              <div style="background-color: ${percentage >= 90 ? '#DC2626' : '#F59E0B'}; height: 100%; width: ${percentage}%;"></div>
            </div>
            <table style="width: 100%; color: #92400E;">
              <tr>
                <td>Spent:</td>
                <td style="text-align: right; font-weight: bold;">${currencySymbol}${spent.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Budget:</td>
                <td style="text-align: right; font-weight: bold;">${currencySymbol}${limit.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Remaining:</td>
                <td style="text-align: right; font-weight: bold; color: ${percentage >= 90 ? '#DC2626' : '#16A34A'};">${currencySymbol}${(limit - spent).toFixed(2)}</td>
              </tr>
            </table>
          </div>
          <a href="${process.env.FRONTEND_URL}/budgets" style="display: inline-block; background-color: #F59E0B; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px;">
            View Details
          </a>
        </div>
      </div>
    `,
  }),

  goalMilestone: (userName, goalName, currentAmount, targetAmount, percentage, currencySymbol) => ({
    subject: `🎉 Goal Milestone: ${goalName} at ${percentage}%!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h1 style="color: #10B981; margin-bottom: 20px;">🎉 Congratulations!</h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Hi ${userName}, you've reached <strong>${percentage}%</strong> of your <strong>${goalName}</strong> goal!
          </p>
          <div style="margin: 30px 0; padding: 20px; background-color: #ECFDF5; border-left: 4px solid #10B981; border-radius: 5px;">
            <p style="color: #065F46; font-weight: bold; margin: 0 0 10px 0;">🎯 Goal Progress:</p>
            <div style="background-color: #D1FAE5; border-radius: 10px; height: 25px; overflow: hidden; margin-bottom: 15px;">
              <div style="background-color: #10B981; height: 100%; width: ${percentage}%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;">
                ${percentage}%
              </div>
            </div>
            <table style="width: 100%; color: #065F46;">
              <tr>
                <td>Current:</td>
                <td style="text-align: right; font-weight: bold;">${currencySymbol}${currentAmount.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Target:</td>
                <td style="text-align: right; font-weight: bold;">${currencySymbol}${targetAmount.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Remaining:</td>
                <td style="text-align: right; font-weight: bold; color: #10B981;">${currencySymbol}${(targetAmount - currentAmount).toFixed(2)}</td>
              </tr>
            </table>
          </div>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Keep up the great work! You're doing amazing! 🚀
          </p>
          <a href="${process.env.FRONTEND_URL}/goals" style="display: inline-block; background-color: #58d0a8; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px;">
            View Goals
          </a>
        </div>
      </div>
    `,
  }),

  noTransactionReminder: (userName, daysSinceLastTransaction) => ({
    subject: '📅 You Haven\'t Logged Any Transactions Recently',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h1 style="color: #6366F1; margin-bottom: 20px;">📅 Missing Transactions?</h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Hi ${userName}, we noticed you haven't logged any transactions in the last <strong>${daysSinceLastTransaction} days</strong>.
          </p>
          <div style="margin: 30px 0; padding: 20px; background-color: #EEF2FF; border-left: 4px solid #6366F1; border-radius: 5px;">
            <p style="color: #3730A3; margin: 0;">
              💡 Regular tracking helps you maintain accurate financial records and make better money decisions!
            </p>
          </div>
          <a href="${process.env.FRONTEND_URL}/transactions" style="display: inline-block; background-color: #6366F1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px;">
            Add Transactions
          </a>
        </div>
      </div>
    `,
  }),

  weeklySummary: (userName, weekData, currencySymbol) => ({
    subject: '📊 Your Weekly Financial Summary',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h1 style="color: #3B82F6; margin-bottom: 20px;">📊 Weekly Summary</h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Hi ${userName}, here's your financial summary for this week:
          </p>
          <div style="margin: 30px 0;">
            <div style="padding: 20px; background-color: #ECFDF5; border-radius: 8px; margin-bottom: 10px;">
              <p style="color: #065F46; margin: 0; font-size: 14px;">Income</p>
              <p style="color: #10B981; margin: 5px 0 0 0; font-size: 24px; font-weight: bold;">${currencySymbol}${weekData.income.toFixed(2)}</p>
            </div>
            <div style="padding: 20px; background-color: #FEF2F2; border-radius: 8px; margin-bottom: 10px;">
              <p style="color: #991B1B; margin: 0; font-size: 14px;">Expenses</p>
              <p style="color: #EF4444; margin: 5px 0 0 0; font-size: 24px; font-weight: bold;">${currencySymbol}${weekData.expenses.toFixed(2)}</p>
            </div>
            <div style="padding: 20px; background-color: #EFF6FF; border-radius: 8px;">
              <p style="color: #1E40AF; margin: 0; font-size: 14px;">Net Savings</p>
              <p style="color: #3B82F6; margin: 5px 0 0 0; font-size: 24px; font-weight: bold;">${currencySymbol}${(weekData.income - weekData.expenses).toFixed(2)}</p>
            </div>
          </div>
          <p style="color: #374151; font-size: 14px; line-height: 1.6;">
            <strong>Transactions:</strong> ${weekData.transactionCount}<br>
            <strong>Most spending:</strong> ${weekData.topCategory || 'N/A'}
          </p>
          <a href="${process.env.FRONTEND_URL}/reports" style="display: inline-block; background-color: #3B82F6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px;">
            View Full Report
          </a>
        </div>
      </div>
    `,
  }),
};

// Send email function
const sendEmail = async (to, template) => {
  try {
    const mailOptions = {
      from: `"Personal Finance Manager" <${process.env.EMAIL_USER}>`,
      to,
      subject: template.subject,
      html: template.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Error sending email to ${to}:`, error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
  emailTemplates,
};
