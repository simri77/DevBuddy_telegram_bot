import { pool } from '../config/database.js';

export async function saveQuizAttempt({
    telegramId,
    language,
    difficulty,
    answers,
}) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const userResult = await client.query(
            'SELECT id FROM users WHERE telegram_id = $1 FOR UPDATE',
            [telegramId]
        );

        if (userResult.rowCount === 0) {
            throw new Error('User not found. Please start the bot again.');
        }

        const userId = userResult.rows[0].id;
        const correctAnswers = answers.filter(answer => answer.isCorrect).length;
        const totalQuestions = answers.length;
        const score = correctAnswers * 10;

        const attemptResult = await client.query(
            `INSERT INTO quiz_attempts
                (user_id, language, difficulty, score, correct_answers, total_questions)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id`,
            [userId, language, difficulty, score, correctAnswers, totalQuestions]
        );

        const attemptId = attemptResult.rows[0].id;

        for (const answer of answers) {
            await client.query(
                `INSERT INTO quiz_answers
                    (attempt_id, question, selected_answer, correct_answer, is_correct)
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    attemptId,
                    answer.question,
                    answer.selectedAnswer,
                    answer.correctAnswer,
                    answer.isCorrect,
                ]
            );
        }

        await client.query(
            `UPDATE users
             SET total_points = total_points + $1,
                 quizzes_completed = quizzes_completed + 1,
                 correct_answers = correct_answers + $2,
                 total_questions = total_questions + $3,
                 updated_at = NOW()
             WHERE id = $4`,
            [score, correctAnswers, totalQuestions, userId]
        );

        await client.query('COMMIT');

        return {
            score,
            correctAnswers,
            totalQuestions,
            accuracy: Math.round((correctAnswers / totalQuestions) * 100),
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export async function getRecentAttempts(telegramId) {
    const result = await pool.query(
        `SELECT
            qa.language,
            qa.difficulty,
            qa.score,
            qa.correct_answers,
            qa.total_questions,
            qa.created_at
         FROM quiz_attempts qa
         JOIN users u ON u.id = qa.user_id
         WHERE u.telegram_id = $1
         ORDER BY qa.created_at DESC
         LIMIT 5`,
        [telegramId]
    );

    return result.rows;
}
