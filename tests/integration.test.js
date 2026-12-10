import 'dotenv/config';

import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';

import {
    pool,
    connectDatabase,
    runMigrations,
} from '../src/config/database.js';

import {
    registerUser,
    getUserProgress,
} from '../src/services/userService.js';

import {
    saveQuizAttempt,
    getRecentAttempts,
} from '../src/services/quizService.js';

let testTelegramIds = [];

before(async () => {
    assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is missing');

    await connectDatabase();
    await runMigrations();

    const base = BigInt(Date.now()) * 100n + BigInt(process.pid) * 2n;

    testTelegramIds = [
        String(base),
        String(base + 1n),
    ];
});

after(async () => {
    try {
        if (testTelegramIds.length > 0) {
            await pool.query(
                'DELETE FROM users WHERE telegram_id = ANY($1::bigint[])',
                [testTelegramIds]
            );
        }
    } finally {
        await pool.end();
    }
});

test('DevBuddy complete database integration test', async () => {
    // 1. Register two independent users.
    const userA = await registerUser({
        id: testTelegramIds[0],
        first_name: 'Integration Test A',
        username: 'integration_test_a',
    });

    const userB = await registerUser({
        id: testTelegramIds[1],
        first_name: 'Integration Test B',
        username: 'integration_test_b',
    });

    assert.ok(userA.id);
    assert.ok(userB.id);
    assert.notEqual(userA.id, userB.id);

    // 2. Register user A again.
    // The existing account should be updated, not duplicated.
    const duplicateA = await registerUser({
        id: testTelegramIds[0],
        first_name: 'Updated Test A',
        username: 'integration_test_a',
    });

    assert.equal(duplicateA.id, userA.id);
    assert.equal(duplicateA.first_name, 'Updated Test A');

    const userCount = await pool.query(
        'SELECT COUNT(*)::int AS count FROM users WHERE telegram_id = ANY($1::bigint[])',
        [testTelegramIds]
    );

    assert.equal(userCount.rows[0].count, 2);

    // 3. Check initial progress.
    const initialProgress = await getUserProgress(testTelegramIds[0]);

    assert.equal(initialProgress.total_points, 0);
    assert.equal(initialProgress.quizzes_completed, 0);
    assert.equal(Number(initialProgress.accuracy), 0);

    // 4. Save a quiz for user A: one correct, one incorrect.
    const resultA = await saveQuizAttempt({
        telegramId: testTelegramIds[0],
        language: 'JavaScript',
        difficulty: 'Easy',
        answers: [
            {
                question: 'Which keyword declares a variable?',
                selectedAnswer: 'let',
                correctAnswer: 'let',
                isCorrect: true,
            },
            {
                question: 'Which method prints to the console?',
                selectedAnswer: 'print()',
                correctAnswer: 'console.log()',
                isCorrect: false,
            },
        ],
    });

    assert.equal(resultA.score, 10);
    assert.equal(resultA.correctAnswers, 1);
    assert.equal(resultA.totalQuestions, 2);
    assert.equal(resultA.accuracy, 50);

    // 5. Save a separate quiz for user B: two correct answers.
    const resultB = await saveQuizAttempt({
        telegramId: testTelegramIds[1],
        language: 'Python',
        difficulty: 'Easy',
        answers: [
            {
                question: 'Which symbol starts a comment?',
                selectedAnswer: '#',
                correctAnswer: '#',
                isCorrect: true,
            },
            {
                question: 'Which function displays output?',
                selectedAnswer: 'print()',
                correctAnswer: 'print()',
                isCorrect: true,
            },
        ],
    });

    assert.equal(resultB.score, 20);
    assert.equal(resultB.correctAnswers, 2);
    assert.equal(resultB.totalQuestions, 2);
    assert.equal(resultB.accuracy, 100);

    // 6. Verify saved answers and attempts.
    const savedData = await pool.query(
        `SELECT
            COUNT(DISTINCT qa.id)::int AS answer_count,
            COUNT(DISTINCT a.id)::int AS attempt_count
         FROM quiz_attempts a
         LEFT JOIN quiz_answers qa ON qa.attempt_id = a.id
         WHERE a.user_id = $1`,
        [userA.id]
    );

    assert.equal(savedData.rows[0].answer_count, 2);
    assert.equal(savedData.rows[0].attempt_count, 1);

    // 7. Verify each user's progress is independent.
    const progressA = await getUserProgress(testTelegramIds[0]);
    const progressB = await getUserProgress(testTelegramIds[1]);

    assert.equal(progressA.total_points, 10);
    assert.equal(progressA.quizzes_completed, 1);
    assert.equal(progressA.correct_answers, 1);
    assert.equal(progressA.total_questions, 2);
    assert.equal(Number(progressA.accuracy), 50);

    assert.equal(progressB.total_points, 20);
    assert.equal(progressB.quizzes_completed, 1);
    assert.equal(progressB.correct_answers, 2);
    assert.equal(progressB.total_questions, 2);
    assert.equal(Number(progressB.accuracy), 100);

    // 8. Verify quiz history is isolated.
    const historyA = await getRecentAttempts(testTelegramIds[0]);
    const historyB = await getRecentAttempts(testTelegramIds[1]);

    assert.equal(historyA.length, 1);
    assert.equal(historyA[0].language, 'JavaScript');

    assert.equal(historyB.length, 1);
    assert.equal(historyB[0].language, 'Python');

    // 9. Verify unknown users have no progress.
    const unknownProgress = await getUserProgress('999999999999999');

    assert.equal(unknownProgress, null);

    // 10. Verify invalid user references are rejected.
    await assert.rejects(
        pool.query(
            `INSERT INTO quiz_attempts
                (user_id, language, difficulty, score, correct_answers, total_questions)
             VALUES ($1, 'Java', 'Easy', 10, 1, 1)`,
            ['9223372036854775807']
        ),
        error => error.code === '23503'
    );

    console.log('\nAll DevBuddy integration checks passed.');
});
