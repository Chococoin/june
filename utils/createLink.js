async function createLink (ctx) {
  const from = ctx.update.message.from
  const name = `${from.username || from.first_name}-${from.id}`

  try {
    const link = await ctx.createChatInviteLink({
      expire_date: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
      creates_join_request: true,
      name
    })
    return link
  } catch (e) {
    console.error('Error creating invite link:', e.description || e.message)
    await ctx.reply('The bot needs admin permissions to generate invite links in this group.')
    return null
  }
}

module.exports = createLink
