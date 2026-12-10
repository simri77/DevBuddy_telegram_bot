import { Markup } from 'telegraf';
import { mainMenu, welcomeText } from '../keyboards/mainMenu.js';
import { getUserProgress, getLeaderboard } from '../services/userService.js';
import { getRecentAttempts } from '../services/quizService.js';

export function registerMenuHandlers(bot) {
    bot.action('menu:main', async ctx => {
        await ctx.answerCbQuery();
        await ctx.editMessageText(welcomeText, mainMenu);
    });

    bot.action('progress', async ctx => {
        await ctx.answerCbQuery();

        const progress = await getUserProgress(ctx.from.id);

        if (!progress) {
            return ctx.editMessageText('No progress yet. Complete your first quiz!');
        }

        await ctx.editMessageText(
            `📊 YOUR PROGRESS\n\n` +
            `🏆 Total points: ${progress.total_points}\n` +
            `🧠 Quizzes completed: ${progress.quizzes_completed}\n` +
            `✅ Correct answers: ${progress.correct_answers}\n` +
            `📝 Total questions: ${progress.total_questions}\n` +
            `🎯 Accuracy: ${progress.accuracy}%`,
            Markup.inlineKeyboard([
                [Markup.button.callback('📜 Recent quizzes', 'history')],
                [Markup.button.callback('🏠 Main menu', 'menu:main')],
            ])
        );
    });

    bot.action('history', async ctx => {
        await ctx.answerCbQuery();

        const attempts = await getRecentAttempts(ctx.from.id);

        if (attempts.length === 0) {
            return ctx.editMessageText(
                'You have not completed any quizzes yet.',
                Markup.inlineKeyboard([
                    [Markup.button.callback('Start quiz', 'quiz:start')],
                    [Markup.button.callback('🏠 Main menu', 'menu:main')],
                ])
            );
        }

        const history = attempts.map((attempt, index) =>
            `${index + 1}. ${attempt.language} — ${attempt.difficulty}\n` +
            `   Score: ${attempt.score} points (${attempt.correct_answers}/${attempt.total_questions})\n` +
            `   Date: ${new Date(attempt.created_at).toLocaleDateString()}`
        ).join('\n\n');

        await ctx.editMessageText(
            `📜 YOUR RECENT QUIZZES\n\n${history}`,
            Markup.inlineKeyboard([
                [Markup.button.callback('📊 My progress', 'progress')],
                [Markup.button.callback('🏠 Main menu', 'menu:main')],
            ])
        );
    });

    bot.action('leaderboard', async ctx => {
        await ctx.answerCbQuery();

        const users = await getLeaderboard();

        if (users.length === 0) {
            return ctx.editMessageText('The leaderboard is empty. Be the first!');
        }

        const rankings = users.map((user, index) => {
            const name = user.first_name || user.username || 'Developer';
            const medal = ['🥇', '🥈', '🥉'][index] || `${index + 1}.`;

            return `${medal} ${name} — ${user.total_points} points`;
        }).join('\n');

        await ctx.editMessageText(
            `🏆 DEV BUDDY LEADERBOARD\n\n${rankings}`,
            Markup.inlineKeyboard([
                [Markup.button.callback('🏠 Main menu', 'menu:main')],
            ])
        );
    });

    bot.action('profile', async ctx => {
        await ctx.answerCbQuery();

        const progress = await getUserProgress(ctx.from.id);
        const name = [ctx.from.first_name, ctx.from.last_name]
            .filter(Boolean)
            .join(' ');

        await ctx.editMessageText(
            `👤 YOUR PROFILE\n\n` +
            `Name: ${name || 'Developer'}\n` +
            `Username: ${ctx.from.username ? '@' + ctx.from.username : 'Not set'}\n` +
            `Telegram ID: ${ctx.from.id}\n\n` +
            `🏆 Points: ${progress?.total_points ?? 0}\n` +
            `🧠 Quizzes: ${progress?.quizzes_completed ?? 0}`,
            Markup.inlineKeyboard([
                [Markup.button.callback('📊 My progress', 'progress')],
                [Markup.button.callback('🏠 Main menu', 'menu:main')],
            ])
        );
    });

    bot.action('tip', async ctx => {
        await ctx.answerCbQuery();

        const tips = [
            '💡 Write small functions that do one job well.',
            '💡 Meaningful variable names make code easier to understand.',
            '💡 Learn to use Git commits to record small, meaningful changes.',
            '💡 Always validate user input before processing it.',
            '💡 Understand the problem before choosing an algorithm.',
            '💡 Write tests for important behavior, not just happy paths.',
        ];

        const tip = tips[Math.floor(Math.random() * tips.length)];

        await ctx.editMessageText(
            `💡 PROGRAMMING TIP\n\n${tip}`,
            Markup.inlineKeyboard([
                [Markup.button.callback('Another tip', 'tip')],
                [Markup.button.callback('🏠 Main menu', 'menu:main')],
            ])
        );
    });

    bot.action('help', async ctx => {
        await ctx.answerCbQuery();

        await ctx.editMessageText(
            `❓ HOW TO USE DEVBUDDY\n\n` +
            `🧠 Start Quiz — choose a language and difficulty, then answer questions.\n\n` +
            `📊 My Progress — see your points and accuracy.\n\n` +
            `📜 Recent Quizzes — review your latest results.\n\n` +
            `🏆 Leaderboard — see the top players.\n\n` +
            `👤 My Profile — view your account information.\n\n` +
            `💡 Programming Tip — get a useful programming tip.\n\n` +
            `Each correct answer earns 10 points.`,
            Markup.inlineKeyboard([
                [Markup.button.callback('🏠 Main menu', 'menu:main')],
            ])
        );
    });

    bot.action('about', async ctx => {
        await ctx.answerCbQuery();

        await ctx.editMessageText(
            `ℹ️ ABOUT DEVBUDDY\n\n` +
            `DevBuddy is a programming companion designed to help developers practice and improve.\n\n` +
            `Built with Node.js, Telegraf, and PostgreSQL.`,
            Markup.inlineKeyboard([
                [Markup.button.callback('🏠 Main menu', 'menu:main')],
            ])
        );
    });
}
