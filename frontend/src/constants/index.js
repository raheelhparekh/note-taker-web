// User roles
export const USER_ROLES = {
  CHILD: 'child',
  PARENT: 'parent',
};

// Note types
export const NOTE_TYPES = {
  TEXT: 'text',
  CHECKLIST: 'checklist',
};

// Note colors
export const NOTE_COLORS = [
  '#fbbf24', // yellow
  '#f87171', // red
  '#60a5fa', // blue
  '#34d399', // green
  '#a78bfa', // purple
  '#fb7185', // pink
  '#fbbf24', // amber
  '#fb923c', // orange
  '#06b6d4', // cyan
  '#84cc16', // lime
];

// Folder colors
export const FOLDER_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
  '#ec4899', // pink
  '#6b7280', // gray
];

// API endpoints (relative to base URL)
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/me',
    UPDATE_PROFILE: '/auth/profile',
    CHANGE_PASSWORD: '/auth/change-password',
    LINK_CHILD: '/auth/link-child',
  },
  NOTES: {
    GET_ALL: '/notes',
    GET_ONE: '/notes',
    CREATE: '/notes',
    UPDATE: '/notes',
    DELETE: '/notes',
    PIN: '/notes',
    ARCHIVE: '/notes',
    TAGS: '/notes/tags',
  },
  FOLDERS: {
    GET_ALL: '/folders',
    GET_ONE: '/folders',
    CREATE: '/folders',
    UPDATE: '/folders',
    DELETE: '/folders',
    BREADCRUMB: '/folders',
  },
};

// Local storage keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  SIDEBAR_COLLAPSED: 'sidebarCollapsed',
};

// Route paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  NOTES: '/notes',
  NOTE_DETAIL: '/notes/:id',
  NEW_NOTE: '/notes/new',
  FOLDERS: '/folders',
  FOLDER_DETAIL: '/folders/:id',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  CHILD_DASHBOARD: '/child/:childId',
};

// Validation constants
export const VALIDATION = {
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  PASSWORD: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 100,
  },
  NOTE: {
    TITLE: {
      MIN_LENGTH: 1,
      MAX_LENGTH: 200,
    },
    CONTENT: {
      MIN_LENGTH: 1,
      MAX_LENGTH: 10000,
    },
    TAG: {
      MAX_LENGTH: 50,
    },
  },
  FOLDER: {
    NAME: {
      MIN_LENGTH: 1,
      MAX_LENGTH: 100,
    },
    DESCRIPTION: {
      MAX_LENGTH: 500,
    },
  },
};

// Theme colors
export const THEME = {
  PRIMARY: '#3b82f6',
  SECONDARY: '#64748b',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  INFO: '#06b6d4',
};

// Breakpoints (for responsive design)
export const BREAKPOINTS = {
  XS: '480px',
  SM: '640px',
  MD: '768px',
  LG: '1024px',
  XL: '1280px',
  '2XL': '1536px',
};

// Animation durations
export const ANIMATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
};

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
};

// File upload constants
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
};