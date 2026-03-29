const { MailerSend, EmailParams, Sender, Recipient } = require('mailersend')

const mailersend = new MailerSend({
  apiKey: process.env.MAILERSEND_API_KEY || ''
})

const sentFrom = new Sender(
  process.env.MAILERSEND_FROM_EMAIL || 'noreply@example.com',
  process.env.MAILERSEND_FROM_NAME || 'Telegram Group'
)

function buildHTML (inviterName, groupTitle, inviteLink) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2>You've been invited!</h2>
      <p><strong>${inviterName}</strong> has invited you to join the Telegram group <strong>${groupTitle}</strong>.</p>
      <p style="margin: 30px 0;">
        <a href="${inviteLink}"
           style="background-color: #0088cc; color: white; padding: 12px 24px;
                  text-decoration: none; border-radius: 6px; display: inline-block;">
          Join the Group
        </a>
      </p>
      <p style="color: #666; font-size: 12px;">
        This invite link will expire in 7 days. If you didn't expect this email, you can ignore it.
      </p>
    </div>
  `
}

async function sendInvitation (email, inviterName, groupTitle, inviteLink) {
  const recipients = [new Recipient(email)]
  const emailParams = new EmailParams()
    .setFrom(sentFrom)
    .setTo(recipients)
    .setSubject(`${inviterName} invited you to join ${groupTitle} on Telegram`)
    .setHtml(buildHTML(inviterName, groupTitle, inviteLink))
    .setText(`${inviterName} invited you to join ${groupTitle}. Click here to join: ${inviteLink}`)

  try {
    await mailersend.email.send(emailParams)
    console.log(`Invitation email sent to ${email}`)
    return true
  } catch (error) {
    console.error('MailerSend error:', error)
    return false
  }
}

module.exports = sendInvitation
