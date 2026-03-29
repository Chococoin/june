const mongoose = require('mongoose')

const InvitationSchema = new mongoose.Schema({
  email: { type: String, required: true },
  invitedBy: {
    telegramID: { type: Number, required: true },
    username: { type: String },
    firstName: { type: String }
  },
  groupChatId: { type: Number, required: true },
  inviteLink: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'joined'],
    default: 'pending'
  }
}, { timestamps: true })

module.exports = mongoose.model('Invitation', InvitationSchema)
