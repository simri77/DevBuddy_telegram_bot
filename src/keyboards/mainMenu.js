import { Markup } from 'telegraf';

export const welcomeText = `👋 Welcome to DevBuddy!

Your personal programming companion! 🚀

Practice coding, solve challenges, track your progress, and grow your developer skills.

What would you like to do today?`;

export const mainMenu = Markup.inlineKeyboard([
    [
        Markup.button.callback('🧠 Start Quiz', 'quiz:start'),
    ],
    [
        Markup.button.callback('📊 My Progress', 'progress'),
        Markup.button.callback('🏆 Leaderboard', 'leaderboard'),
    ],
    [
        Markup.button.callback('👤 My Profile', 'profile'),
        Markup.button.callback('💡 Programming Tip', 'tip'),
    ],
    [
        Markup.button.callback('❓ Help', 'help'),
        Markup.button.callback('ℹ️ About', 'about'),
    ],
]);
