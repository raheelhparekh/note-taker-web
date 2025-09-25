# Notes App Backend

A comprehensive note-taking application backend built with Node.js, Express, and MongoDB, designed for children and their parents with role-based access control.

## 🌟 Features

### Authentication & Authorization
- **Role-based authentication** (Child/Parent)
- **JWT tokens** with HTTP-only cookies
- **Secure password hashing** with bcrypt
- **Parent-child relationship** management

### Note Management
- **Create, read, update, delete** notes
- **Two note types**: Text notes and Checklist notes
- **Tag system** for categorization
- **Pin/unpin** notes
- **Archive/unarchive** notes
- **Full-text search** functionality

### Folder Organization
- **Hierarchical folder structure**
- **Nested folders** support
- **Move notes** between folders
- **Folder breadcrumb** navigation

### Security
- **CORS protection** with configurable origins
- **Rate limiting** for API endpoints
- **Helmet** for security headers
- **Input validation** with express-validator
- **SQL injection** protection via mongoose

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/notes-app
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   COOKIE_EXPIRE=7
   CLIENT_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   - Local: Start your MongoDB service
   - Cloud: Ensure your MongoDB Atlas cluster is running

5. **Run the application**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

## 📊 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String ('child' | 'parent'),
  children: [ObjectId], // For parent users
  parent: ObjectId,     // For child users
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Notes Collection
```javascript
{
  _id: ObjectId,
  title: String,
  content: String,
  type: String ('text' | 'checklist'),
  checklist: [{
    text: String,
    completed: Boolean
  }],
  tags: [String],
  folder: ObjectId,
  owner: ObjectId,
  color: String,
  isPinned: Boolean,
  isArchived: Boolean,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Folders Collection
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  owner: ObjectId,
  parentFolder: ObjectId,
  color: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/link-child` - Link child to parent (parent only)

### Notes
- `GET /api/notes` - Get user notes (with filters)
- `GET /api/notes/:id` - Get single note
- `POST /api/notes` - Create new note (child only)
- `PUT /api/notes/:id` - Update note (child only)
- `DELETE /api/notes/:id` - Delete note (child only)
- `PATCH /api/notes/:id/pin` - Toggle pin status (child only)
- `PATCH /api/notes/:id/archive` - Toggle archive status (child only)
- `GET /api/notes/tags` - Get user's tags

### Folders
- `GET /api/folders` - Get user folders
- `GET /api/folders/:id` - Get folder with contents
- `POST /api/folders` - Create new folder (child only)
- `PUT /api/folders/:id` - Update folder (child only)
- `DELETE /api/folders/:id` - Delete folder (child only)
- `GET /api/folders/:id/breadcrumb` - Get folder breadcrumb

## 🛡️ Security Features

### Authentication
- JWT tokens stored in HTTP-only cookies
- Secure cookie settings for production
- Password hashing with bcrypt (salt rounds: 12)

### Authorization
- Role-based access control
- Parent users can view children's notes (read-only)
- Children can only modify their own content

### API Security
- Rate limiting (100 requests/15min general, 10 requests/15min auth)
- CORS with configurable origins
- Helmet for security headers
- Input validation and sanitization

## 🔧 Available Scripts

```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start

# Format code with Prettier
npm run format

# Check code formatting
npm run format:check
```

## 📈 Features Overview

### For Children
- ✅ Create and edit notes
- ✅ Organize notes in folders
- ✅ Add tags to notes
- ✅ Create checklist-style notes
- ✅ Pin important notes
- ✅ Archive old notes
- ✅ Full-text search

### For Parents
- ✅ View children's notes (read-only)
- ✅ Browse children's folder structure
- ✅ Search through children's notes
- ✅ Link multiple children to account

## 🎯 Role-Based Access Control

### Child Users
- Full CRUD operations on their own notes and folders
- Cannot access other users' content
- Cannot modify parent account settings

### Parent Users  
- Read-only access to linked children's content
- Can link/unlink children
- Cannot create/modify notes or folders
- Must be explicitly granted access to child accounts

## 🔍 Search & Filter Features

### Note Filtering
- **Text search**: Full-text search across title and content
- **Tag filtering**: Filter by one or more tags
- **Folder filtering**: View notes in specific folders
- **Type filtering**: Filter by note type (text/checklist)
- **Status filtering**: Filter by pinned/archived status
- **Pagination**: Efficient pagination for large datasets

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── noteController.js    # Notes CRUD operations
│   │   └── folderController.js  # Folder management
│   ├── middleware/
│   │   ├── auth.js             # Authentication middleware
│   │   ├── errorHandler.js     # Global error handling
│   │   └── validation.js       # Input validation
│   ├── models/
│   │   ├── User.js             # User schema
│   │   ├── Note.js             # Note schema
│   │   └── Folder.js           # Folder schema
│   ├── routes/
│   │   ├── authRoutes.js       # Auth endpoints
│   │   ├── noteRoutes.js       # Note endpoints
│   │   └── folderRoutes.js     # Folder endpoints
│   ├── utils/
│   │   ├── asyncHandler.js     # Async error handling
│   │   ├── errorResponse.js    # Custom error class
│   │   └── jwt.js              # JWT utilities
│   └── index.js                # App entry point
├── .env.example                # Environment variables template
├── .gitignore                  # Git ignore rules
├── .prettierrc                 # Prettier configuration
├── package.json                # Dependencies and scripts
└── README.md                   # This file
```

## 🔄 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/notes-app |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRE` | JWT expiration time | 7d |
| `COOKIE_EXPIRE` | Cookie expiration (days) | 7 |
| `CLIENT_URL` | Frontend URL for CORS | http://localhost:3000 |

## 🚦 Health Check

The server provides a health check endpoint:

```bash
GET /health
```

Response:
```json
{
  "success": true,
  "message": "Server is running",
  "data": {
    "environment": "development",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## 📝 API Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message description"
}
```

## 🧪 Testing

The API can be tested using tools like:
- **Postman** - Import the collection for easy testing
- **Thunder Client** - VS Code extension
- **curl** - Command line testing

Example login request:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "child@example.com", "password": "password123"}'
```

## 🔐 Production Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure proper MongoDB URI
4. Set up SSL certificates
5. Configure proper CORS origins

### Security Checklist
- [ ] Strong JWT secret key
- [ ] HTTPS enabled
- [ ] Secure cookie settings
- [ ] Rate limiting configured
- [ ] MongoDB access restricted
- [ ] Environment variables secured

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run formatting: `npm run format`
5. Test your changes
6. Submit a pull request

## 📄 License

This project is licensed under the ISC License.