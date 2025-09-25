# API Documentation - Notes App

## 🌐 Base URL
```
Development: http://localhost:8000/api
```

## 🔐 Authentication

All API endpoints (except registration and login) require authentication via JWT token.

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Token Management
- **Storage**: JWT tokens are stored in localStorage
- **Expiry**: Tokens expire after 7 days
- **Refresh**: Manual re-authentication required after expiry

---

## 🔑 Authentication Endpoints

### POST `/auth/register`
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "child", // or "parent"
  "parentEmail": "parent@example.com" // Required only for child accounts
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "token": "jwt.token.here",
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "child",
      "parent": "parent_id", // Only for child accounts
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  },
  "message": "User registered successfully"
}
```

**Validation Rules:**
- `name`: 2-50 characters
- `email`: Valid email format, unique
- `password`: Minimum 6 characters
- `role`: Must be 'child' or 'parent'
- `parentEmail`: Required for child accounts, must be existing parent

---

### POST `/auth/login`
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "token": "jwt.token.here",
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "child",
      "parent": "parent_id"
    }
  },
  "message": "Login successful"
}
```

---

### POST `/auth/logout`
Logout current user (clears server-side session).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### GET `/auth/me`
Get current user profile information.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "child",
    "parent": {
      "_id": "parent_id",
      "name": "Jane Doe",
      "email": "jane@example.com"
    },
    "children": [] // Only for parent accounts
  }
}
```

---

### PUT `/auth/profile`
Update user profile information.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "Updated Name",
  "email": "newemail@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "Updated Name",
    "email": "newemail@example.com",
    "role": "child"
  },
  "message": "Profile updated successfully"
}
```

---

### PUT `/auth/change-password`
Change user password.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### POST `/auth/link-child`
Link a child account to parent (Parent only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Parent accounts only

**Request Body:**
```json
{
  "childEmail": "child@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "child": {
      "_id": "child_id",
      "name": "Child Name",
      "email": "child@example.com",
      "role": "child"
    }
  },
  "message": "Child linked successfully"
}
```

---

## 📝 Notes Endpoints

### GET `/notes`
Get notes list (with role-based filtering).

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `childId` (optional): For parents to view specific child's notes
- `folderId` (optional): Filter by folder
- `search` (optional): Search in title and content
- `tags` (optional): Filter by tags
- `archived` (optional): Include/exclude archived notes
- `pinned` (optional): Filter pinned notes
- `page` (optional): Pagination (default: 1)
- `limit` (optional): Results per page (default: 20)

**Example Request:**
```
GET /api/notes?childId=child_id&search=homework&page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "_id": "note_id",
        "title": "Math Homework",
        "content": "Complete exercises 1-10",
        "author": {
          "_id": "author_id",
          "name": "John Doe"
        },
        "folder": {
          "_id": "folder_id",
          "name": "School"
        },
        "tags": ["homework", "math"],
        "color": "#1976d2",
        "isPinned": false,
        "isArchived": false,
        "createdAt": "2025-01-01T00:00:00.000Z",
        "updatedAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

---

### GET `/notes/:id`
Get single note by ID.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "note_id",
    "title": "Math Homework",
    "content": "Complete exercises 1-10",
    "author": {
      "_id": "author_id",
      "name": "John Doe"
    },
    "folder": {
      "_id": "folder_id",
      "name": "School"
    },
    "tags": ["homework", "math"],
    "color": "#1976d2",
    "isPinned": false,
    "isArchived": false,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

### POST `/notes`
Create a new note (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only

**Request Body:**
```json
{
  "title": "Math Homework",
  "content": "Complete exercises 1-10",
  "folderId": "folder_id", // Optional
  "tags": ["homework", "math"], // Optional
  "color": "#1976d2", // Optional
  "isPinned": false // Optional
}
```

**Validation Rules:**
- `title`: Required, max 200 characters
- `content`: Required
- `folderId`: Must be valid folder owned by user
- `tags`: Array of strings
- `color`: Valid hex color code
- `isPinned`: Boolean

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "new_note_id",
    "title": "Math Homework",
    "content": "Complete exercises 1-10",
    "author": "user_id",
    "folder": "folder_id",
    "tags": ["homework", "math"],
    "color": "#1976d2",
    "isPinned": false,
    "isArchived": false,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  },
  "message": "Note created successfully"
}
```

---

### PUT `/notes/:id`
Update existing note (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only (own notes)

**Request Body:**
```json
{
  "title": "Updated Math Homework",
  "content": "Complete exercises 1-15",
  "folderId": "new_folder_id",
  "tags": ["homework", "math", "updated"],
  "color": "#388e3c"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "note_id",
    "title": "Updated Math Homework",
    "content": "Complete exercises 1-15",
    "author": "user_id",
    "folder": "new_folder_id",
    "tags": ["homework", "math", "updated"],
    "color": "#388e3c",
    "isPinned": false,
    "isArchived": false,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T01:00:00.000Z"
  },
  "message": "Note updated successfully"
}
```

---

### DELETE `/notes/:id`
Delete note (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only (own notes)

**Response:**
```json
{
  "success": true,
  "message": "Note deleted successfully"
}
```

---

### PATCH `/notes/:id/pin`
Toggle note pin status (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only (own notes)

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "note_id",
    "isPinned": true
  },
  "message": "Note pinned successfully"
}
```

---

### PATCH `/notes/:id/archive`
Toggle note archive status (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only (own notes)

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "note_id",
    "isArchived": true
  },
  "message": "Note archived successfully"
}
```

---

### GET `/notes/tags`
Get all tags used by user or child.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `childId` (optional): For parents to view specific child's tags

**Response:**
```json
{
  "success": true,
  "data": {
    "tags": [
      {
        "name": "homework",
        "count": 15
      },
      {
        "name": "math",
        "count": 8
      },
      {
        "name": "science",
        "count": 5
      }
    ]
  }
}
```

---

## 📁 Folders Endpoints

### GET `/folders`
Get folders list (with role-based filtering).

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `childId` (optional): For parents to view specific child's folders
- `parentId` (optional): Filter by parent folder
- `search` (optional): Search in folder names

**Response:**
```json
{
  "success": true,
  "data": {
    "folders": [
      {
        "_id": "folder_id",
        "name": "School Work",
        "description": "All school-related notes",
        "owner": {
          "_id": "owner_id",
          "name": "John Doe"
        },
        "parent": null,
        "color": "#1976d2",
        "notesCount": 15,
        "createdAt": "2025-01-01T00:00:00.000Z",
        "updatedAt": "2025-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

---

### GET `/folders/:id`
Get single folder by ID.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "folder_id",
    "name": "School Work",
    "description": "All school-related notes",
    "owner": {
      "_id": "owner_id",
      "name": "John Doe"
    },
    "parent": null,
    "color": "#1976d2",
    "notes": [
      {
        "_id": "note_id",
        "title": "Math Homework",
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "subfolders": [
      {
        "_id": "subfolder_id",
        "name": "Mathematics",
        "color": "#388e3c"
      }
    ],
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

### POST `/folders`
Create a new folder (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only

**Request Body:**
```json
{
  "name": "Science Projects",
  "description": "All my science projects", // Optional
  "parentId": "parent_folder_id", // Optional
  "color": "#4caf50" // Optional
}
```

**Validation Rules:**
- `name`: Required, max 100 characters, unique within parent
- `description`: Optional, max 500 characters
- `parentId`: Must be valid folder owned by user
- `color`: Valid hex color code

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "new_folder_id",
    "name": "Science Projects",
    "description": "All my science projects",
    "owner": "user_id",
    "parent": "parent_folder_id",
    "color": "#4caf50",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  },
  "message": "Folder created successfully"
}
```

---

### PUT `/folders/:id`
Update existing folder (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only (own folders)

**Request Body:**
```json
{
  "name": "Updated Science Projects",
  "description": "Updated description",
  "parentId": "new_parent_id",
  "color": "#2196f3"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "folder_id",
    "name": "Updated Science Projects",
    "description": "Updated description",
    "owner": "user_id",
    "parent": "new_parent_id",
    "color": "#2196f3",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T01:00:00.000Z"
  },
  "message": "Folder updated successfully"
}
```

---

### DELETE `/folders/:id`
Delete folder (Children only).

**Headers:** `Authorization: Bearer <token>`

**Permissions:** Child accounts only (own folders)

**Note:** Folder must be empty (no subfolders or notes) to be deleted.

**Response:**
```json
{
  "success": true,
  "message": "Folder deleted successfully"
}
```

---

### GET `/folders/:id/breadcrumb`
Get folder breadcrumb path.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "breadcrumb": [
      {
        "_id": "root_folder_id",
        "name": "School Work"
      },
      {
        "_id": "parent_folder_id",
        "name": "Science"
      },
      {
        "_id": "current_folder_id",
        "name": "Physics"
      }
    ]
  }
}
```

---

## ⚠️ Error Responses

### Standard Error Format
```json
{
  "success": false,
  "error": "Error message here",
  "stack": "Error stack trace (development only)"
}
```

### Common HTTP Status Codes

| Status | Meaning | Description |
|--------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists |
| 422 | Unprocessable Entity | Validation errors |
| 500 | Internal Server Error | Server error |

### Example Error Responses

**Validation Error (400):**
```json
{
  "success": false,
  "error": "Name is required, Email must be valid"
}
```

**Authentication Error (401):**
```json
{
  "success": false,
  "error": "Not authorized to access this route"
}
```

**Permission Error (403):**
```json
{
  "success": false,
  "error": "Only children can create notes"
}
```

**Not Found Error (404):**
```json
{
  "success": false,
  "error": "Note not found"
}
```

---

## 🔄 API Rate Limiting

Rate limiting is implemented to prevent abuse:

- **General API**: 100 requests per 15 minutes per IP
- **Authentication**: 5 login attempts per 15 minutes per IP
- **Registration**: 3 accounts per hour per IP

**Rate Limit Headers:**
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

---

## 📊 Response Pagination

For endpoints returning lists, pagination is implemented:

**Request Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response Format:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

## 🔐 Security Headers

All API responses include security headers:

```http
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
```

---

## 📝 API Testing

### Using curl

**Register a new child:**
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "child",
    "parentEmail": "parent@example.com"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Create a note:**
```bash
curl -X POST http://localhost:8000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "My First Note",
    "content": "This is the content of my first note",
    "tags": ["test", "first"]
  }'
```