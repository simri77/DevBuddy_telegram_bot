# DevBuddy 🤖

**Your Personal Programming Companion on Telegram**

DevBuddy is a Telegram bot designed to help learners improve their programming knowledge through interactive quizzes, progress tracking, programming tips, and learning challenges.

## Features

- Interactive programming quizzes
- Multiple programming languages
- Different difficulty levels
- Instant answer feedback
- Points and score tracking
- User profiles and learning progress
- Quiz history
- Leaderboard
- Daily programming challenges
- Programming tips

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| JavaScript (ES Modules) | Application development |
| Telegraf | Telegram Bot API |
| PostgreSQL | Database |
| node-postgres (`pg`) | Database connection |
| dotenv | Environment configuration |

## Project Structure

```text
DevBuddy/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── database/
│   │   └── migrations/
│   ├── data/
│   │   └── questions.js
│   ├── handlers/
│   │   ├── menu.js
│   │   └── quiz.js
│   ├── keyboards/
│   │   └── mainMenu.js
│   ├── scripts/
│   │   └── migrate.js
│   ├── services/
│   │   ├── quizService.js
│   │   └── userService.js
│   └── bot.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Requirements

- Node.js 22 or later
- PostgreSQL
- npm
- A Telegram bot token from [BotFather](https://t.me/BotFather)

## Installation

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd DevBuddy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create your local environment file:

```bash
cp .env.example .env
```

Add your Telegram bot token and PostgreSQL connection URL to `.env`.

### 4. Set up PostgreSQL

Create a database named `devbuddy`:

```sql
CREATE DATABASE devbuddy;
```

Make sure your `DATABASE_URL` matches your PostgreSQL username, password, host, and database name.

### 5. Run database migrations

```bash
npm run db:migrate
```

### 6. Start the bot

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

## Available Commands

| Command | Description |
|---|---|
| `/start` | Start DevBuddy |
| `/help` | View usage instructions |
| `/about` | Learn about DevBuddy |

## Database

DevBuddy uses PostgreSQL to store:

- Telegram user information
- User points and statistics
- Quiz attempts
- Individual quiz answers
- Quiz performance history

Database changes are managed through numbered SQL migrations.

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Submit a pull request.

## License

To be determined.

---

**DevBuddy — Learn. Practice. Improve.**