-- ============================================================
--  TestGenie — MySQL Schema
--  Run: mysql -u <user> -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS testgenie
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE testgenie;

-- ── users ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id           CHAR(36)        NOT NULL,
    name         VARCHAR(120)    NOT NULL,
    email        VARCHAR(255)    NOT NULL,
    password     VARCHAR(255)        NULL COMMENT 'bcrypt hash; NULL for OAuth users',
    provider     ENUM('local','google') NOT NULL DEFAULT 'local',
    avatar       VARCHAR(500)        NULL,
    is_active    TINYINT(1)      NOT NULL DEFAULT 1,
    created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_users_email (email),
    INDEX        idx_users_created_at (created_at)
) ENGINE=InnoDB;

-- ── test_history ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS test_history (
    id             CHAR(36)      NOT NULL,
    user_id        CHAR(36)      NOT NULL,
    input_type     ENUM('code','api','user_story','pseudocode') NOT NULL,
    language       VARCHAR(20)   NOT NULL DEFAULT 'python',
    input_content  TEXT          NOT NULL,
    output_result  LONGTEXT          NULL COMMENT 'JSON: testCases + executableTests',
    test_count     SMALLINT      NOT NULL DEFAULT 0,
    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_history_user    (user_id),
    INDEX idx_history_type    (input_type),
    INDEX idx_history_created (created_at),

    CONSTRAINT fk_history_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ── project_files ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS project_files (
    id           CHAR(36)      NOT NULL,
    user_id      CHAR(36)      NOT NULL,
    project_name VARCHAR(255)  NOT NULL DEFAULT 'Untitled Project',
    file_name    VARCHAR(255)  NOT NULL,
    file_path    VARCHAR(500)  NOT NULL,
    extension    VARCHAR(20)       NULL,
    content      MEDIUMTEXT        NULL COMMENT 'Source content, max ~16 MB',
    line_count   INT           NOT NULL DEFAULT 0,
    created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_files_user    (user_id),
    INDEX idx_files_project (project_name),

    CONSTRAINT fk_files_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ── api_tests ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS api_tests (
    id            CHAR(36)     NOT NULL,
    user_id       CHAR(36)     NOT NULL,
    endpoint      VARCHAR(500) NOT NULL,
    method        ENUM('GET','POST','PUT','DELETE','PATCH') NOT NULL,
    request_body  JSON             NULL COMMENT 'Request body schema',
    headers       JSON             NULL COMMENT 'Request headers',
    response_body JSON             NULL COMMENT 'Generated mock success response',
    test_result   LONGTEXT         NULL COMMENT 'JSON: full GenerateResponse',
    language      VARCHAR(20)  NOT NULL DEFAULT 'python',
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_api_user    (user_id),
    INDEX idx_api_method  (method),
    INDEX idx_api_created (created_at),

    CONSTRAINT fk_api_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ── user_activity ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_activity (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id     CHAR(36)        NOT NULL,
    action      VARCHAR(100)    NOT NULL COMMENT 'e.g. generate_tests, upload_project',
    metadata    JSON                NULL COMMENT 'Extra context (input_type, language, etc.)',
    ip_address  VARCHAR(45)         NULL COMMENT 'IPv4 or IPv6',
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_activity_user    (user_id),
    INDEX idx_activity_action  (action),
    INDEX idx_activity_created (created_at),

    CONSTRAINT fk_activity_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
--  Sample data  (remove before production)
-- ============================================================

-- Password is bcrypt hash of "Test@1234"
INSERT INTO users (id, name, email, password, provider) VALUES
    ('a1b2c3d4-0001-0001-0001-000000000001', 'Alice Dev',   'alice@example.com', '$2b$12$KIXtTqSqSqSqSqSqSqSqSuQwErTyUiOpAsDfGhJkLzXcVbNmQwErT', 'local'),
    ('a1b2c3d4-0002-0002-0002-000000000002', 'Bob Tester',  'bob@example.com',   '$2b$12$KIXtTqSqSqSqSqSqSqSqSuQwErTyUiOpAsDfGhJkLzXcVbNmQwErT', 'local');

INSERT INTO test_history (id, user_id, input_type, language, input_content, test_count) VALUES
    ('h1000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001', 'code', 'python', 'def add(a, b): return a + b', 7),
    ('h1000001-0000-0000-0000-000000000002', 'a1b2c3d4-0002-0002-0002-000000000002', 'api',  'python', 'POST /api/users',             5);

INSERT INTO api_tests (id, user_id, endpoint, method, request_body, language) VALUES
    ('e2000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001',
     'https://api.example.com/users', 'POST',
     '{"name": "string", "email": "string"}', 'python');
