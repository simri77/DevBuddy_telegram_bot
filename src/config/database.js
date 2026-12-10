import pg from 'pg';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { Pool } = pg;

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

pool.on('error', error => {
    console.error('Unexpected PostgreSQL error:', error);
});

export async function connectDatabase() {
    const result = await pool.query(
        'SELECT NOW() AS current_time'
    );

    console.log(
        'PostgreSQL connected:',
        result.rows[0].current_time
    );
}

export async function runMigrations() {
    const currentFile = fileURLToPath(import.meta.url);
    const currentDirectory = path.dirname(currentFile);

    const migrationsDirectory = path.join(
        currentDirectory,
        '../database/migrations'
    );

    const client = await pool.connect();

    try {
        // Prevent two application instances from running migrations
        // simultaneously.
        await client.query('SELECT pg_advisory_lock($1, $2)', [74621, 1]);

        // Store the migrations that have already been applied.
        await client.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id BIGSERIAL PRIMARY KEY,
                migration_name VARCHAR(255) UNIQUE NOT NULL,
                applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
        `);

        const files = (await readdir(migrationsDirectory))
            .filter(file => /^\d+_.+\.sql$/.test(file))
            .sort();

        for (const file of files) {
            const existing = await client.query(
                `SELECT id
                 FROM schema_migrations
                 WHERE migration_name = $1`,
                [file]
            );

            if (existing.rowCount > 0) {
                console.log(`Already applied: ${file}`);
                continue;
            }

            const migrationPath = path.join(
                migrationsDirectory,
                file
            );

            const sql = await readFile(migrationPath, 'utf8');

            console.log(`Applying migration: ${file}`);

            try {
                await client.query('BEGIN');

                await client.query(sql);

                await client.query(
                    `INSERT INTO schema_migrations (migration_name)
                     VALUES ($1)`,
                    [file]
                );

                await client.query('COMMIT');

                console.log(`Successfully applied: ${file}`);
            } catch (error) {
                await client.query('ROLLBACK');
                throw new Error(
                    `Migration failed: ${file}. ${error.message}`,
                    { cause: error }
                );
            }
        }

        console.log('Database migrations completed.');
    } finally {
        try {
            await client.query(
                'SELECT pg_advisory_unlock($1, $2)',
                [74621, 1]
            );
        } finally {
            client.release();
        }
    }
}
