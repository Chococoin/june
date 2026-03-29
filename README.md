# June - Telegram Email Invite Bot

A Telegram bot that sends email invitations to join a group. Built as an **educational open source project** to demonstrate how to use the Telegram Bot API for everyday tasks like sending emails, generating invite links, and managing group access.

## What You'll Learn

- Setting up a Telegram bot with [Telegraf](https://telegrafjs.org/)
- Generating and managing Telegram group invite links via the Bot API
- Sending transactional emails with [MailerSend](https://www.mailersend.com/)
- Persisting data with MongoDB and Mongoose
- Managing secrets in open source projects (dotenv + `.env.example`)
- Handling `chat_join_request` events for controlled group access

## How It Works

1. An admin uses `/invite email@example.com` in the Telegram group
2. The bot generates a unique invite link using `createChatInviteLink()`
3. The bot sends an email via MailerSend with the invite link
4. The invitation is saved in MongoDB for tracking
5. When someone clicks the link and requests to join, the bot auto-approves them

## Setup

### Prerequisites

- Node.js 18+
- MongoDB instance (local or Atlas)
- A [Telegram Bot Token](https://core.telegram.org/bots#botfather) from @BotFather
- A [MailerSend](https://www.mailersend.com/) account and API key

### Installation

```bash
git clone https://github.com/your-username/june.git
cd june
npm install
```

### Configuration

Copy the environment template and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `TELEGRAM_APIKEY` | Bot token from @BotFather |
| `MONGODB_URL` | MongoDB connection string |
| `MAILERSEND_API_KEY` | MailerSend API key |
| `MAILERSEND_FROM_EMAIL` | Verified sender email in MailerSend |
| `MAILERSEND_FROM_NAME` | Sender display name |
| `GROUP_CHAT_ID` | Your Telegram group chat ID |

### Bot Permissions

The bot needs to be added to the group as an **administrator** with these permissions:
- **Invite users via link** - to generate invite links
- **Approve join requests** - to auto-approve users who click the invite

### Run

```bash
npm start
```

## Commands

| Command | Description |
|---------|-------------|
| `/start` | Welcome message with usage instructions |
| `/invite email@example.com` | Send an email invitation (admin only, groups only) |
| `/invites` | View the last 10 invitations |

## Project Structure

```
june/
├── bot.js                 # Main bot - commands, handlers, middleware
├── Schemas/
│   └── Invitation.js      # MongoDB schema for tracking invitations
├── utils/
│   ├── createLink.js      # Telegram invite link generation
│   └── sendInvitation.js  # MailerSend email sending
├── .env.example           # Environment variables template
├── .gitignore             # Keeps secrets out of the repo
├── package.json
├── LICENSE
└── README.md
```

## Related Projects

This project follows patterns established in more complex Telegram bot ecosystems:

- **[Abracadabra](https://github.com/chocosfera/abracadabra)** - A Telegram bot for blockchain community management with email verification, referral systems, and smart contract integration. The invite link generation and MailerSend patterns in June are adapted from this project.

- **[ChocosferaBot](https://github.com/chocosfera/chocosferaBot)** - A decentralized ecosystem bot with token creation, NFT management, and tree adoption. Shares the same Telegraf architecture and join request handling patterns.

Both projects demonstrate how Telegram bots can be extended far beyond simple commands into full-featured platforms.

## License

MIT
