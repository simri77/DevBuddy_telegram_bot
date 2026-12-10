
import 'dotenv/config';
import { Telegraf } from 'telegraf';
import https from 'node:https';
import dns from 'node:dns';

import {
    connectDatabase,
    runMigrations,
    pool,
} from './config/database.js';

import { registerUser } from './services/userService.js';
import { registerQuizHandlers } from './handlers/quiz.js';
import { registerMenuHandlers } from './handlers/menu.js';
import { mainMenu, welcomeText } from './keyboards/mainMenu.js';

if (!process.env.BOT_TOKEN) {
    throw new Error('BOT_TOKEN is missing from .env');
}

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing from .env');
}

// Force IPv4 DNS resolution for Telegram HTTPS requests.
const telegramAgent = new https.Agent({
    keepAlive: true,

    lookup(hostname, options, callback) {
        dns.lookup(
            hostname,
            {
                ...options,
                family: 4,
            },
            callback
        );
    },
});

const bot = new Telegraf(process.env.BOT_TOKEN, {
    telegram: {
        agent: telegramAgent,
    },
});

bot.start(async ctx => {
    try {
        await registerUser(ctx.from);
        await ctx.reply(welcomeText, mainMenu);
    } catch (error) {
        console.error('Start command error:', error);
        await ctx.reply('Could not load your account. Please try again.');
    }
});

bot.command('help', async ctx => {
    await ctx.reply(
        'Use the menu to start quizzes, track your progress, and explore DevBuddy.'
    );
});

bot.command('about', async ctx => {
    await ctx.reply(
        'DevBuddy is your programming companion, built with Node.js, Telegraf, and PostgreSQL.'
    );
});

registerQuizHandlers(bot);
registerMenuHandlers(bot);

bot.on('text', async ctx => {
    await ctx.reply(
        'Use the buttons below to explore DevBuddy.',
        mainMenu
    );
});

bot.catch((error, ctx) => {
    console.error(`Bot error while handling ${ctx.updateType}:`, error);
});

async function startBot() {
    try {
        await connectDatabase();
        await runMigrations();

        await bot.launch();

        console.log('DevBuddy is running!');
    } catch (error) {
        console.error('Could not start DevBuddy:', error);

        telegramAgent.destroy();
        await pool.end();

        process.exit(1);
    }
}

startBot();

process.once('SIGINT', () => {
    bot.stop('SIGINT');
    telegramAgent.destroy();
    pool.end();
});

process.once('SIGTERM', () => {
    bot.stop('SIGTERM');
    telegramAgent.destroy();
    pool.end();
});
