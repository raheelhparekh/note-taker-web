import { create } from 'zustand';
import { notesService } from '../services/notesService.js';

export const useNotesStore = create((set, get) => ({
  // State
  notes: [],
  currentNote: null,
  tags: [],
  isLoading: false,
  error: null,
  filters: {
    search: '',
    tags: [],
    folder: '',
    type: '',
    pinned: undefined,
    archived: false,
  },
  pagination: {
    current: 1,
    total: 0,
    pages: 0,
    count: 0,
    totalCount: 0,
  },

  // Actions
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  clearFilters: () => {
    set({
      filters: {
        search: '',
        tags: [],
        folder: '',
        type: '',
        pinned: undefined,
        archived: false,
      },
    });
  },

  fetchNotes: async (childId = null) => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const queryFilters = { ...filters };
      if (childId) {
        queryFilters.childId = childId;
      }

      const response = await notesService.getNotes(queryFilters);
      if (response.success) {
        set({
          notes: response.data.notes,
          pagination: response.data.pagination,
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch notes',
        isLoading: false,
      });
    }
  },

  fetchNote: async (noteId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await notesService.getNote(noteId);
      if (response.success) {
        set({
          currentNote: response.data.note,
          isLoading: false,
        });
        return response.data.note;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch note',
        isLoading: false,
      });
      throw error;
    }
  },

  createNote: async (noteData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await notesService.createNote(noteData);
      if (response.success) {
        const newNote = response.data.note;
        set((state) => ({
          notes: [newNote, ...state.notes],
          isLoading: false,
        }));
        return newNote;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to create note',
        isLoading: false,
      });
      throw error;
    }
  },

  updateNote: async (noteId, noteData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await notesService.updateNote(noteId, noteData);
      if (response.success) {
        const updatedNote = response.data.note;
        set((state) => ({
          notes: state.notes.map((note) =>
            note._id === noteId ? updatedNote : note
          ),
          currentNote:
            state.currentNote?._id === noteId ? updatedNote : state.currentNote,
          isLoading: false,
        }));
        return updatedNote;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to update note',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteNote: async (noteId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await notesService.deleteNote(noteId);
      if (response.success) {
        set((state) => ({
          notes: state.notes.filter((note) => note._id !== noteId),
          currentNote:
            state.currentNote?._id === noteId ? null : state.currentNote,
          isLoading: false,
        }));
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to delete note',
        isLoading: false,
      });
      throw error;
    }
  },

  togglePin: async (noteId) => {
    try {
      const response = await notesService.togglePin(noteId);
      if (response.success) {
        const updatedNote = response.data.note;
        set((state) => ({
          notes: state.notes.map((note) =>
            note._id === noteId ? updatedNote : note
          ),
          currentNote:
            state.currentNote?._id === noteId ? updatedNote : state.currentNote,
        }));
        return updatedNote;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to toggle pin',
      });
      throw error;
    }
  },

  toggleArchive: async (noteId) => {
    try {
      const response = await notesService.toggleArchive(noteId);
      if (response.success) {
        const updatedNote = response.data.note;
        set((state) => ({
          notes: state.notes.map((note) =>
            note._id === noteId ? updatedNote : note
          ),
          currentNote:
            state.currentNote?._id === noteId ? updatedNote : state.currentNote,
        }));
        return updatedNote;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to toggle archive',
      });
      throw error;
    }
  },

  fetchTags: async (childId = null) => {
    try {
      const response = await notesService.getTags(childId);
      if (response.success) {
        set({ tags: response.data.tags });
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch tags',
      });
    }
  },

  clearError: () => set({ error: null }),

  setCurrentNote: (note) => set({ currentNote: note }),

  clearCurrentNote: () => set({ currentNote: null }),

  // Helper methods
  getPinnedNotes: () => {
    const { notes } = get();
    return notes.filter((note) => note.isPinned && !note.isArchived);
  },

  getArchivedNotes: () => {
    const { notes } = get();
    return notes.filter((note) => note.isArchived);
  },

  getActiveNotes: () => {
    const { notes } = get();
    return notes.filter((note) => !note.isArchived);
  },

  getNotesByFolder: (folderId) => {
    const { notes } = get();
    return notes.filter((note) => note.folder?._id === folderId);
  },

  getNotesInFolder: (folderId) => {
    const { notes } = get();
    return notes.filter((note) => note.folder?._id === folderId);
  },

  getNotesByTag: (tag) => {
    const { notes } = get();
    return notes.filter((note) => note.tags.includes(tag));
  },

  getFilteredNotes: ({ searchTerm = '', folderId = null, isPinned = undefined, isArchived = undefined }) => {
    const { notes } = get();
    return notes.filter((note) => {
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        if (
          !note.title.toLowerCase().includes(searchLower) &&
          !note.content.toLowerCase().includes(searchLower) &&
          !note.tags.some(tag => tag.toLowerCase().includes(searchLower))
        ) {
          return false;
        }
      }

      // Folder filter
      if (folderId && note.folder?._id !== folderId) {
        return false;
      }

      // Pinned filter
      if (isPinned !== undefined && note.isPinned !== isPinned) {
        return false;
      }

      // Archived filter
      if (isArchived !== undefined && note.isArchived !== isArchived) {
        return false;
      }

      return true;
    });
  },
}));