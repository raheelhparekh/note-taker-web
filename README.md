# Notes App - Role-Based Note Taking System

A modern, full-stack web application for note-taking with role-based access control designed for children and parents. Built with React, Node.js, Express, and MongoDB.

## 🌟 Overview

The Notes App is a comprehensive note-taking platform that enables children to create, organize, and manage their notes while allowing parents to monitor their children's academic progress. The application implements a robust role-based access control system with distinct capabilities for different user types.

## 🎯 Key Features

### 🧑‍🎓 **Student (Child) Features**
- **Full Note Management**: Create, edit, delete, and organize notes
- **Folder Organization**: Create and manage folders to categorize notes
- **Note Customization**: 
  - Color-coding for visual organization
  - Pin important notes
  - Archive completed notes
  - Add tags for better searchability
- **Rich Text Support**: Write comprehensive notes with formatting
- **Search & Filter**: Find notes quickly using search functionality
- **Dashboard**: Personal overview of recent notes and activities

### 👨‍👩‍👧‍👦 **Parent Features**
- **Read-Only Access**: View all children's notes and folders
- **Child Monitoring**: Access multiple children's accounts from one dashboard
- **Progress Tracking**: Monitor children's note-taking activities
- **Account Management**: Link child accounts to parent profile
- **Dashboard Overview**: Centralized view of all children's activities

### 🔐 **Authentication & Security**
- **Secure Registration**: Role-based account creation
- **JWT Authentication**: Secure token-based authentication
- **Password Protection**: Encrypted password storage
- **Session Management**: Automatic logout and security features

### 🎨 **User Experience**
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Modern UI**: Clean, professional interface with Material-UI
- **Dark/Light Theme Support**: Customizable appearance
- **Intuitive Navigation**: Easy-to-use sidebar and navigation
- **Real-time Updates**: Instant synchronization of changes

## 🏗️ **Architecture**

### **Frontend** (React + Vite)
```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── auth/           # Authentication components
│   │   ├── ui/             # Generic UI components
│   │   └── Layout.jsx      # Main layout wrapper
│   ├── pages/              # Page components
│   │   ├── Dashboard.jsx   # Main dashboard
│   │   ├── CreateNote.jsx  # Note creation/editing
│   │   ├── NotesPage.jsx   # Notes listing
│   │   └── ProfilePage.jsx # User profile management
│   ├── services/           # API service layers
│   ├── store/              # Zustand state management
│   ├── hooks/              # Custom React hooks
│   └── utils/              # Helper functions
```

### **Backend** (Node.js + Express)
```
backend/
├── src/
│   ├── controllers/        # Request handlers
│   │   ├── authController.js
│   │   ├── noteController.js
│   │   └── folderController.js
│   ├── middleware/         # Custom middleware
│   │   ├── auth.js        # Authentication middleware
│   │   ├── roleAuth.js    # Role-based authorization
│   │   └── validation.js  # Input validation
│   ├── models/            # MongoDB schemas
│   │   ├── User.js
│   │   ├── Note.js
│   │   └── Folder.js
│   ├── routes/            # API routes
│   └── utils/             # Helper functions
```

## 🔑 **Role-Based Access Control**

### **Authentication Levels**
1. **Public Routes**: Registration, login
2. **Protected Routes**: Require authentication
3. **Role-Restricted Routes**: Require specific roles

### **Permission Matrix**

| Feature | Child (Student) | Parent |
|---------|----------------|---------|
| Create Notes | ✅ Full Access | ❌ No Access |
| Edit Notes | ✅ Own Notes | ❌ No Access |
| Delete Notes | ✅ Own Notes | ❌ No Access |
| View Notes | ✅ Own Notes | ✅ Children's Notes |
| Create Folders | ✅ Full Access | ❌ No Access |
| Manage Folders | ✅ Own Folders | ❌ No Access |
| Pin/Archive Notes | ✅ Own Notes | ❌ No Access |
| Profile Management | ✅ Own Profile | ✅ Own Profile |
| Link Children | ❌ No Access | ✅ Full Access |

### **Role Implementation**

#### **Middleware Protection**
```javascript
// Role-based middleware
export const restrictToChildren = (req, res, next) => {
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can perform this action', 403));
  }
  next();
};

export const allowViewOnly = (req, res, next) => {
  // Allows both children and parents to view
  next();
};
```

#### **Route Protection**
```javascript
// Children-only routes
router.post('/', restrictToChildren, validateNoteCreation, createNote);
router.put('/:id', restrictToChildren, validateNoteUpdate, updateNote);
router.delete('/:id', restrictToChildren, deleteNote);

// View-only routes (both roles)
router.get('/', allowViewOnly, getNotes);
router.get('/:id', allowViewOnly, getNote);
```

## 🚀 **Getting Started**

### **Prerequisites**
- Node.js (v18 or higher)
- MongoDB (v5.0 or higher)
- npm or yarn package manager

### **Installation**

1. **Clone the repository**
```bash
git clone https://github.com/raheelhparekh/note-taker-web.git
cd note-taker-web
```

2. **Backend Setup**
```bash
cd backend
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configurations
# MONGODB_URI=mongodb://localhost:27017/notes-app
# JWT_SECRET=your-secret-key
# JWT_EXPIRE=7d
# COOKIE_EXPIRE=7
# CLIENT_URL=http://localhost:5173
```

3. **Frontend Setup**
```bash
cd ../frontend
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:8000/api" > .env
```

4. **Start Development Servers**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

5. **Access the Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000

## 📊 **Database Schema**

### **User Model**
```javascript
{
  _id: ObjectId,
  name: String (required, 2-50 chars),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['child', 'parent']),
  parent: ObjectId (ref: User, only for children),
  children: [ObjectId] (ref: User, only for parents),
  createdAt: Date,
  updatedAt: Date
}
```

### **Note Model**
```javascript
{
  _id: ObjectId,
  title: String (required, max 200 chars),
  content: String (required),
  author: ObjectId (ref: User, required),
  folder: ObjectId (ref: Folder, optional),
  tags: [String],
  color: String (default: '#1976d2'),
  isPinned: Boolean (default: false),
  isArchived: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### **Folder Model**
```javascript
{
  _id: ObjectId,
  name: String (required, max 100 chars),
  description: String (optional),
  owner: ObjectId (ref: User, required),
  parent: ObjectId (ref: Folder, optional),
  color: String (default: '#1976d2'),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 **Configuration**

### **Environment Variables**

#### **Backend (.env)**
```bash
# Server Configuration
NODE_ENV=development
PORT=8000

# Database
MONGODB_URI=mongodb://localhost:27017/notes-app

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
COOKIE_EXPIRE=7

# CORS
CLIENT_URL=http://localhost:5173
```

#### **Frontend (.env)**
```bash
# API Configuration
VITE_API_URL=http://localhost:8000/api
```

## 🛠️ **Development**

### **Available Scripts**

#### **Backend**
```bash
npm run dev        # Start development server with nodemon
npm start         # Start production server
npm run format    # Format code with Prettier
```

#### **Frontend**
```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Lint code with ESLint
```

### **Code Structure Standards**

- **Components**: Use functional components with hooks
- **State Management**: Zustand for global state
- **Styling**: Material-UI with custom theming
- **API Calls**: Centralized in service files
- **Error Handling**: Consistent error boundaries
- **Validation**: Client and server-side validation

## 📈 **Performance Features**

- **Lazy Loading**: Components loaded on demand
- **Optimized Queries**: Efficient database operations
- **Caching**: Browser and server-side caching
- **Compression**: Gzip compression for API responses
- **Rate Limiting**: API rate limiting for security
- **Image Optimization**: Optimized asset delivery

## 🔒 **Security Features**

- **Input Validation**: Comprehensive validation on both client and server
- **SQL Injection Prevention**: MongoDB with Mongoose ODM
- **XSS Protection**: Content sanitization
- **CORS Configuration**: Proper cross-origin resource sharing
- **Helmet.js**: Security headers
- **JWT Security**: Secure token handling
- **Password Hashing**: bcrypt for password encryption

## 🧪 **Testing**

The application includes comprehensive testing strategies:

- **Unit Tests**: Individual component and function testing
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Full user journey testing
- **Security Tests**: Authentication and authorization testing

## 📚 **Usage Examples**

### **Creating a Student Account**
1. Navigate to the application
2. Click "Sign Up" tab
3. Fill in: Name, Email, Password
4. Select "Student Account"
5. Enter parent's email address
6. Click "Create Account"

### **Creating a Parent Account**
1. Navigate to the application
2. Click "Sign Up" tab
3. Fill in: Name, Email, Password
4. Select "Parent Account"
5. Click "Create Account"

### **Student - Creating a Note**
1. Login as student
2. Click "New Note" or navigate to "/notes/new"
3. Add title and content
4. Optionally select folder and color
5. Click "Save Note"

### **Parent - Viewing Child's Notes**
1. Login as parent
2. Select child from sidebar
3. View all child's notes and folders
4. Navigate through their organizational structure