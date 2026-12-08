PRAGMA foreign_keys = ON;

-- Drop tables (child tables first)
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS user_track_progress;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS roadmap_steps;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS career_tracks;

-- 1. Career Tracks
CREATE TABLE career_tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL
);

-- 2. Roadmap Steps
CREATE TABLE roadmap_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    step_order INTEGER NOT NULL,
    FOREIGN KEY (track_id) REFERENCES career_tracks(id),
    UNIQUE (track_id, step_order)
);

-- 3. Users
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL
);

-- 4. User Track Progress
CREATE TABLE user_track_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    step_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (step_id) REFERENCES roadmap_steps(id),
    UNIQUE (user_id, step_id)
);

-- 5. Projects
CREATE TABLE projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    creator_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    FOREIGN KEY (creator_id) REFERENCES users(id)
);

-- 6. Applications
CREATE TABLE applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    applicant_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    UNIQUE (project_id, applicant_id),
    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (applicant_id) REFERENCES users(id)
);

-- INSERT DATA

INSERT INTO career_tracks (title, description) VALUES
('Frontend Development', 'Build interactive and responsive websites.'),
('Backend Development', 'Build server-side applications and APIs.'),
('Cybersecurity', 'Learn how to protect systems and networks.');

INSERT INTO roadmap_steps (track_id, title, description, step_order) VALUES
(1, 'HTML & CSS', 'Learn website structure and styling.', 1),
(1, 'JavaScript', 'Learn programming and DOM manipulation.', 2),
(1, 'React', 'Build interactive user interfaces.', 3),


(2, 'Programming Basics', 'Learn programming fundamentals.', 1),
(2, 'SQL & Databases', 'Learn database design and SQL.', 2),
(2, 'Node.js', 'Learn backend development with Node.js.', 3),


(3, 'Networking Basics', 'Understand computer networks.', 1),
(3, 'Linux Fundamentals', 'Learn Linux commands and systems.', 2),
(3, 'Security Fundamentals', 'Learn basic security concepts.', 3);

INSERT INTO users (full_name, email, role) VALUES
('Mahmoud Waleed', 'mahmoud00m99@gmail.com', 'creator'),
('Ahmed Walid', 'ahmedwalid12208@gmail.com', 'explorer'),
('Youssef Mohamed', 'yoyomosman2015@gmail.com', 'explorer');

INSERT INTO user_track_progress (user_id, step_id, status) VALUES
(2, 1, 'completed'),
(2, 2, 'in_progress'),
(3, 4, 'completed');

INSERT INTO projects (creator_id, title, status) VALUES
(1, 'SkillBridge - Student Skill Exchange Platform', 'open'),
(1, 'TrackMate - Smart Career Roadmap Planner', 'open'),
(1, 'CampusConnect - University Events & Clubs Hub', 'closed');

INSERT INTO applications (project_id, applicant_id, status) VALUES
(1, 2, 'accepted'),
(1, 3, 'pending'),
(2, 3, 'pending');

-- SELECT QUERIES

-- 1. Get all career tracks
SELECT id, title, description
FROM career_tracks;

-- 2. Get roadmap steps for a specific track
SELECT id, title, description, step_order
FROM roadmap_steps
WHERE track_id = 1
ORDER BY step_order;

-- 3. Get a user's roadmap progress
SELECT roadmap_steps.id AS step_id, roadmap_steps.title, user_track_progress.status
FROM user_track_progress
JOIN roadmap_steps ON roadmap_steps.id = user_track_progress.step_id
WHERE user_track_progress.user_id = 2;

-- 4. Get projects with creator name and application count
SELECT projects.id, projects.title, projects.status, users.full_name AS creator_name,
 COUNT(applications.id) AS total_applications
FROM projects
JOIN users ON users.id = projects.creator_id
LEFT JOIN applications ON applications.project_id = projects.id
GROUP BY projects.id;

-- 5. Get applications for a specific project
SELECT applications.id, users.full_name AS applicant_name, applications.status
FROM applications
JOIN users ON users.id = applications.applicant_id
WHERE applications.project_id = 1;