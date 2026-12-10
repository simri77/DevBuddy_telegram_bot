import { pool } from '../config/database.js';

export async function registerUser(telegramUser) {
    const query = `
        INSERT INTO users (telegram_id, first_name, username)
        VALUES ($1, $2, $3)
        ON CONFLICT (telegram_id)
        DO UPDATE SET
            first_name = EXCLUDED.first_name,
            username = EXCLUDED.username,
            updated_at = NOW()
        RETURNING *
    `;

    const values = [
        telegramUser.id,
        telegramUser.first_name || 'Developer',
        telegramUser.username || null,
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
}

export async function getUserProgress(telegramId) {
    const query = `
        SELECT
            total_points,
            quizzes_completed,
            correct_answers,
            total_questions,
            CASE
                WHEN total_questions = 0 THEN 0
                ELSE ROUND(
                    correct_answers * 100.0 / total_questions,
                    1
                )
            END AS accuracy
        FROM users
        WHERE telegram_id = $1
    `;

    const result = await pool.query(query, [telegramId]);

    return result.rows[0] || null;
}

export async function getLeaderboard() {
    const query = `
        SELECT
            first_name,
            username,
            total_points,
            quizzes_completed
        FROM users
        ORDER BY total_points DESC, quizzes_completed DESC
        LIMIT 10
    `;

    const result = await pool.query(query);

    return result.rows;
}
