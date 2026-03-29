const nodemailer = require('nodemailer')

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

function createTransport () {
  if (process.env.MAILERSEND_API_KEY) {
    const { MailerSend, EmailParams, Sender, Recipient } = require('mailersend')
    return { type: 'mailersend', MailerSend, EmailParams, Sender, Recipient }
  }
  return { type: 'sendmail', transporter: nodemailer.createTransport({ sendmail: true }) }
}

async function sendInvitation (email, inviterName, groupTitle, inviteLink) {
  const subject = `${inviterName} invited you to join ${groupTitle} on Telegram`
  const html = buildHTML(inviterName, groupTitle, inviteLink)
  const text = `${inviterName} invited you to join ${groupTitle}. Click here to join: ${inviteLink}`

  const transport = createTransport()

  try {
    if (transport.type === 'mailersend') {
      const { MailerSend, EmailParams, Sender, Recipient } = transport
      const mailersend = new MailerSend({ apiKey: process.env.MAILERSEND_API_KEY })
      const sentFrom = new Sender(
        process.env.MAILERSEND_FROM_EMAIL || 'noreply@example.com',
        process.env.MAILERSEND_FROM_NAME || 'Telegram Group'
      )
      const emailParams = new EmailParams()
        .setFrom(sentFrom)
        .setTo([new Recipient(email)])
        .setSubject(subject)
        .setHtml(html)
        .setText(text)
      await mailersend.email.send(emailParams)
    } else {
      const fromName = process.env.MAILERSEND_FROM_NAME || 'June Bot'
      const fromEmail = process.env.MAILERSEND_FROM_EMAIL || 'june-bot@localhost'
      await transport.transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: email,
        subject,
        html,
        text
      })
    }

    console.log(`Invitation email sent to ${email} (via ${transport.type})`)
    return true
  } catch (error) {
    console.error(`Email error (${transport.type}):`, error)
    return false
  }
}

module.exports = sendInvitation
