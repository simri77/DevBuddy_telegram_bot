CREATE TABLE IF NOT EXISTS quiz_answers (
    id BIGSERIAL PRIMARY KEY,
    attempt_id BIGINT NOT NULL
        REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    selected_answer TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_total_points
ON users(total_points DESC);

CREATE INDEX IF NOT EXISTS idx_answers_attempt_id
ON quiz_answers(attempt_id);
