import api from './api.js';

export const notesService = {
  // Get all notes with filters
  getNotes: async (filters = {}) => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });

    const response = await api.get(`/notes?${params}`);
    return response.data;
  },

  // Get single note
  getNote: async (noteId) => {
    const response = await api.get(`/notes/${noteId}`);
    return response.data;
  },

  // Create new note
  createNote: async (noteData) => {
    const response = await api.post('/notes', noteData);
    return response.data;
  },

  // Update note
  updateNote: async (noteId, noteData) => {
    const response = await api.put(`/notes/${noteId}`, noteData);
    return response.data;
  },

  // Delete note
  deleteNote: async (noteId) => {
    const response = await api.delete(`/notes/${noteId}`);
    return response.data;
  },

  // Toggle pin status
  togglePin: async (noteId) => {
    const response = await api.patch(`/notes/${noteId}/pin`);
    return response.data;
  },

  // Toggle archive status
  toggleArchive: async (noteId) => {
    const response = await api.patch(`/notes/${noteId}/archive`);
    return response.data;
  },

  // Get user tags
  getTags: async (childId = null) => {
    const params = childId ? `?childId=${childId}` : '';
    const response = await api.get(`/notes/tags${params}`);
    return response.data;
  },
};