import 'dotenv/config';

import {
    connectDatabase,
    runMigrations,
    pool,
} from '../config/database.js';

async function migrate() {
    try {
        if (!process.env.DATABASE_URL) {
            throw new Error('DATABASE_URL is missing from .env');
        }

        await connectDatabase();
        await runMigrations();

        console.log('All migrations are up to date.');
    } catch (error) {
        console.error('Migration error:', error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

migrate();
