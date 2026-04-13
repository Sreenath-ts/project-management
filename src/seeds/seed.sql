-- Test credentials required by the assignment:
-- Email: test@example.com
-- Password: password123 (bcrypt cost 12 hash below)

INSERT INTO users (id, name, email, password)
VALUES (
  '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13',
  'Test User',
  'test@example.com',
  '$2b$12$kGkrfQTkGn34TfdPOwdcBOQy2tybLcYnIvBQITrRvfuAAzZZ0lXvi'
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO projects (id, name, description, owner_id)
VALUES (
  'a92d7f61-3c44-4e5b-8d9a-1f0b2c3d4e5f',
  'TaskFlow Seed Project',
  'Seeded project for backend review',
  '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, due_date, created_by)
VALUES
  (
    '7c1e2a9b-5f63-4d88-b2a1-9e4c6f7a8b2d',
    'Seed TODO task',
    'Todo task from seed data',
    'todo',
    'medium',
    'a92d7f61-3c44-4e5b-8d9a-1f0b2c3d4e5f',
    '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13',
    CURRENT_DATE + INTERVAL '7 day',
    '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13'
  ),
  (
    'd4b9c1e7-8a2f-4c6d-9f3b-0e1a2b3c4d5e',
    'Seed In Progress task',
    'In progress task from seed data',
    'in_progress',
    'high',
    'a92d7f61-3c44-4e5b-8d9a-1f0b2c3d4e5f',
    '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13',
    CURRENT_DATE + INTERVAL '5 day',
    '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13'
  ),
  (
    'e8f2a6c9-0d3b-4f7a-8c1e-2b9d6a5f3c4e',
    'Seed Done task',
    'Done task from seed data',
    'done',
    'low',
    'a92d7f61-3c44-4e5b-8d9a-1f0b2c3d4e5f',
    '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13',
    CURRENT_DATE + INTERVAL '2 day',
    '3f5a8d2c-1b7e-4a9f-9c21-6d4f2b8e7a13'
  )
ON CONFLICT (id) DO NOTHING;
