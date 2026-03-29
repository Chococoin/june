require('dotenv').config()
const { Telegraf } = require('telegraf')
const mongoose = require('mongoose')

const Invitation = require('./Schemas/Invitation')
const createLink = require('./utils/createLink')
const sendInvitation = require('./utils/sendInvitation')

const bot = new Telegraf(process.env.TELEGRAM_APIKEY)

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URL)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err))

// Set bot commands
bot.telegram.setMyCommands([
  { command: 'start', description: 'Welcome message' },
  { command: 'invite', description: 'Send email invitation - /invite email@example.com' },
  { command: 'invites', description: 'View invitation history' }
])

// /start command
bot.start((ctx) => {
  ctx.reply(
    'Welcome! I can send email invitations to join this Telegram group.\n\n' +
    'Use /invite email@example.com in a group to send an invitation.\n' +
    'Use /invites to see the invitation history.'
  )
})

// /invite command
bot.command('invite', async (ctx) => {
  // Must be used in a group
  if (ctx.chat.type === 'private') {
    return ctx.reply('This command only works in groups. Add me to a group and try again.')
  }

  // Check if user is admin
  const member = await ctx.getChatMember(ctx.from.id)
  if (!['creator', 'administrator'].includes(member.status)) {
    return ctx.reply('Only group admins can send invitations.')
  }

  // Extract email from command
  const args = ctx.message.text.split(' ')
  const email = args[1]

  if (!email || !email.includes('@')) {
    return ctx.reply('Please provide a valid email.\nUsage: /invite email@example.com')
  }

  await ctx.reply(`Generating invite link and sending email to ${email}...`)

  // Generate invite link
  const linkData = await createLink(ctx)
  if (!linkData) return

  const inviteLink = linkData.invite_link
  const inviterName = ctx.from.first_name || ctx.from.username || 'Someone'
  const groupTitle = ctx.chat.title || 'Telegram Group'

  // Send email
  const sent = await sendInvitation(email, inviterName, groupTitle, inviteLink)

  if (!sent) {
    return ctx.reply('Failed to send the email. Please check the MailerSend configuration.')
  }

  // Save to database
  await Invitation.create({
    email,
    invitedBy: {
      telegramID: ctx.from.id,
      username: ctx.from.username,
      firstName: ctx.from.first_name
    },
    groupChatId: ctx.chat.id,
    inviteLink
  })

  ctx.reply(`Invitation sent to ${email}!`)
})

// /invites command
bot.command('invites', async (ctx) => {
  const chatId = ctx.chat.type === 'private' ? null : ctx.chat.id
  const query = chatId ? { groupChatId: chatId } : { 'invitedBy.telegramID': ctx.from.id }

  const invitations = await Invitation.find(query).sort({ createdAt: -1 }).limit(10)

  if (invitations.length === 0) {
    return ctx.reply('No invitations found.')
  }

  const list = invitations.map((inv, i) => {
    const date = inv.createdAt.toISOString().split('T')[0]
    return `${i + 1}. ${inv.email} - ${inv.status} (${date})`
  }).join('\n')

  ctx.reply(`Last invitations:\n\n${list}`)
})

// Handle join requests - auto approve
bot.on('chat_join_request', async (ctx) => {
  const joinRequest = ctx.update.chat_join_request
  const userId = joinRequest.from.id
  const linkName = joinRequest.invite_link?.name

  if (!linkName) return

  // Extract inviter ID from link name (format: username-telegramID)
  const inviterId = parseInt(linkName.split('-').pop())

  // Approve the join request
  try {
    await ctx.approveChatJoinRequest(userId)
    console.log(`Approved join request from ${joinRequest.from.first_name}`)

    // Update invitation status
    const inviterInvitations = await Invitation.find({
      'invitedBy.telegramID': inviterId,
      groupChatId: joinRequest.chat.id,
      status: 'pending'
    }).sort({ createdAt: -1 }).limit(1)

    if (inviterInvitations.length > 0) {
      inviterInvitations[0].status = 'joined'
      await inviterInvitations[0].save()
    }
  } catch (e) {
    console.error('Error approving join request:', e.message)
  }
})

// Launch bot
bot.launch()
  .then(() => console.log('Bot is running!'))
  .catch(err => console.error('Bot launch error:', err))

// Graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
