-- USERS
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'principal')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CONTENT
CREATE TABLE content (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    subject VARCHAR(50) NOT NULL,
    file_path TEXT,
    file_type VARCHAR(20),
    file_size INT,
    uploaded_by INT REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_reason TEXT,
    approved_by INT REFERENCES users(id),
    approved_at TIMESTAMP,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SCHEDULING
CREATE TABLE content_schedule (
    id SERIAL PRIMARY KEY,
    content_id INT REFERENCES content(id) ON DELETE CASCADE,
    rotation_order INT DEFAULT 1,
    duration INT NOT NULL, -- minutes
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);