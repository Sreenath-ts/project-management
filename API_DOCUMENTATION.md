# API Documentation

Base URL: `http://localhost:3000/api`

All endpoints (except register/login) require authentication via JWT cookie.

## Authentication

### Register
```
POST /auth/register

Body:
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "member" // or "admin"
}

Response:
{
  "success": true,
  "message": "User registered successfully",
  "user": { ... }
}
```

### Login
```
POST /auth/login

Body:
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "user": { ... }
}
```

### Logout
```
POST /auth/logout

Response:
{
  "success": true,
  "message": "Logout successful"
}
```

## Projects

### Get All Projects
```
GET /projects

Response:
{
  "success": true,
  "projects": [...]
}
```
- Admins get all projects
- Members get only assigned projects

### Get Single Project
```
GET /projects/:id

Response:
{
  "success": true,
  "project": {
    "id": 1,
    "name": "Project Name",
    "description": "...",
    "members": [...]
  }
}
```

### Create Project (Admin Only)
```
POST /projects

Body:
{
  "name": "New Project",
  "description": "Project description"
}

Response:
{
  "success": true,
  "message": "Project created successfully",
  "project": { ... }
}
```

### Delete Project (Admin Only)
```
DELETE /projects/:id

Response:
{
  "success": true,
  "message": "Project deleted successfully"
}
```

### Assign Member (Admin Only)
```
POST /projects/:id/members

Body:
{
  "userId": 2
}

Response:
{
  "success": true,
  "message": "Member assigned to project successfully"
}
```

### Get Project Members
```
GET /projects/:id/members

Response:
{
  "success": true,
  "members": [...]
}
```

## Tasks

### Get Project Tasks
```
GET /projects/:projectId/tasks

Response:
{
  "success": true,
  "tasks": [...]
}
```

### Create Task
```
POST /projects/:projectId/tasks

Body:
{
  "title": "Task title",
  "description": "Task description"
}

Response:
{
  "success": true,
  "message": "Task created successfully",
  "task": { ... }
}
```

### Update Task Status
```
PATCH /tasks/:id/status

Body:
{
  "status": "in_progress" // todo, in_progress, or done
}

Response:
{
  "success": true,
  "message": "Task status updated successfully",
  "task": { ... }
}
```

Valid status transitions:
- todo → in_progress
- in_progress → todo
- in_progress → done

Invalid transitions return 400 error.

### Update Task
```
PUT /tasks/:id

Body:
{
  "title": "Updated title",
  "description": "Updated description"
}

Response:
{
  "success": true,
  "message": "Task updated successfully",
  "task": { ... }
}
```

### Delete Task
```
DELETE /tasks/:id

Response:
{
  "success": true,
  "message": "Task deleted successfully"
}
```

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Error description"
}
```
