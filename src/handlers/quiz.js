import { Markup } from 'telegraf';
import { questions } from '../data/questions.js';
import { saveQuizAttempt } from '../services/quizService.js';

const sessions = new Map();

const languages = Object.keys(questions);
const difficulties = ['Easy', 'Medium', 'Hard'];

function quizMenu() {
    return Markup.inlineKeyboard([
        [Markup.button.callback('JavaScript', 'language:JavaScript')],
        [Markup.button.callback('Python', 'language:Python')],
        [Markup.button.callback('Java', 'language:Java')],
        [Markup.button.callback('⬅️ Main menu', 'menu:main')],
    ]);
}

function difficultyMenu() {
    return Markup.inlineKeyboard([
        ...difficulties.map(level => [
            Markup.button.callback(level, `difficulty:${level}`),
        ]),
        [Markup.button.callback('⬅️ Languages', 'quiz:back')],
        [Markup.button.callback('🏠 Main menu', 'menu:main')],
    ]);
}

function questionKeyboard(question) {
    return Markup.inlineKeyboard(
        question.options.map((option, index) => [
            Markup.button.callback(option, `answer:${index}`),
        ])
    );
}

function nextKeyboard() {
    return Markup.inlineKeyboard([
        [Markup.button.callback('➡️ Next question', 'quiz:next')],
        [Markup.button.callback('🏠 Main menu', 'menu:main')],
    ]);
}

async function showQuestion(ctx, session) {
    const question = session.questions[session.index];

    session.awaitingAnswer = true;

    await ctx.editMessageText(
        `🧠 ${session.language} — ${session.difficulty}\n\n` +
        `Question ${session.index + 1}/${session.questions.length}\n\n` +
        `${question.question}\n\n` +
        'Choose your answer:',
        questionKeyboard(question)
    );
}

export function registerQuizHandlers(bot) {
    bot.action('quiz:start', async ctx => {
        await ctx.answerCbQuery();

        sessions.delete(ctx.from.id);

        await ctx.editMessageText(
            '🧠 Choose a programming language:',
            quizMenu()
        );
    });

    bot.action('quiz:back', async ctx => {
        await ctx.answerCbQuery();
        await ctx.editMessageText(
            '🧠 Choose a programming language:',
            quizMenu()
        );
    });

    bot.action(/^language:(.+)$/, async ctx => {
        await ctx.answerCbQuery();

        const language = ctx.match[1];

        if (!languages.includes(language)) {
            return ctx.editMessageText('Invalid language. Please start again.');
        }

        sessions.set(ctx.from.id, {
            language,
            difficulty: null,
            questions: [],
            index: 0,
            answers: [],
            awaitingAnswer: false,
        });

        await ctx.editMessageText(
            `You selected ${language}.\n\nChoose your difficulty:`,
            difficultyMenu()
        );
    });

    bot.action(/^difficulty:(Easy|Medium|Hard)$/, async ctx => {
        await ctx.answerCbQuery();

        const session = sessions.get(ctx.from.id);

        if (!session) {
            return ctx.editMessageText(
                'Your quiz session expired. Please start a new quiz.',
                Markup.inlineKeyboard([
                    [Markup.button.callback('Start quiz', 'quiz:start')],
                ])
            );
        }

        session.difficulty = ctx.match[1];
        session.questions = [...questions[session.language][session.difficulty]];
        session.index = 0;
        session.answers = [];

        await showQuestion(ctx, session);
    });

    bot.action(/^answer:(\d+)$/, async ctx => {
        const session = sessions.get(ctx.from.id);

        if (!session || !session.awaitingAnswer) {
            return ctx.answerCbQuery('This question has already been answered.');
        }

        const question = session.questions[session.index];
        const selectedIndex = Number(ctx.match[1]);

        if (
            !question ||
            !Number.isInteger(selectedIndex) ||
            selectedIndex < 0 ||
            selectedIndex >= question.options.length
        ) {
            return ctx.answerCbQuery('Invalid answer.');
        }

        session.awaitingAnswer = false;

        const isCorrect = selectedIndex === question.answer;
        const selectedAnswer = question.options[selectedIndex];
        const correctAnswer = question.options[question.answer];

        session.answers.push({
            question: question.question,
            selectedAnswer,
            correctAnswer,
            isCorrect,
        });

        await ctx.answerCbQuery(
            isCorrect ? 'Correct! +10 points' : 'Not quite!'
        );

        await ctx.editMessageText(
            `${isCorrect ? '✅ Correct!' : '❌ Incorrect!'}\n\n` +
            `Your answer: ${selectedAnswer}\n` +
            `Correct answer: ${correctAnswer}\n\n` +
            `💡 ${question.explanation}\n\n` +
            `Score so far: ${session.answers.filter(a => a.isCorrect).length * 10} points`,
            nextKeyboard()
        );
    });

    bot.action('quiz:next', async ctx => {
        await ctx.answerCbQuery();

        const session = sessions.get(ctx.from.id);

        if (!session) {
            return ctx.editMessageText('Your quiz session expired. Start a new quiz.');
        }

        session.index++;

        if (session.index < session.questions.length) {
            return showQuestion(ctx, session);
        }

        try {
            const result = await saveQuizAttempt({
                telegramId: ctx.from.id,
                language: session.language,
                difficulty: session.difficulty,
                answers: session.answers,
            });

            sessions.delete(ctx.from.id);

            await ctx.editMessageText(
                `🏁 Quiz completed!\n\n` +
                `💻 Language: ${session.language}\n` +
                `⭐ Difficulty: ${session.difficulty}\n\n` +
                `✅ Correct: ${result.correctAnswers}/${result.totalQuestions}\n` +
                `🎯 Accuracy: ${result.accuracy}%\n` +
                `🏆 Points earned: ${result.score}\n\n` +
                `Your result has been saved to PostgreSQL!`,
                Markup.inlineKeyboard([
                    [Markup.button.callback('🔄 Play again', 'quiz:start')],
                    [Markup.button.callback('📊 My progress', 'progress')],
                    [Markup.button.callback('🏠 Main menu', 'menu:main')],
                ])
            );
        } catch (error) {
            console.error('Could not save quiz:', error);

            await ctx.editMessageText(
                'Your quiz finished, but saving the result failed. Please try again later.'
            );
        }
    });
}
