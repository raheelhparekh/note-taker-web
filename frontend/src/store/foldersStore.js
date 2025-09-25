import { create } from 'zustand';
import { foldersService } from '../services/foldersService.js';

export const useFoldersStore = create((set, get) => ({
  // State
  folders: [],
  currentFolder: null,
  breadcrumb: [],
  isLoading: false,
  error: null,

  // Actions
  fetchFolders: async (childId = null) => {
    set({ isLoading: true, error: null });
    try {
      const response = await foldersService.getFolders(childId);
      if (response.success) {
        set({
          folders: response.data.folders,
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch folders',
        isLoading: false,
      });
    }
  },

  fetchFolder: async (folderId, childId = null) => {
    set({ isLoading: true, error: null });
    try {
      const response = await foldersService.getFolder(folderId, childId);
      if (response.success) {
        set({
          currentFolder: response.data.folder,
          isLoading: false,
        });
        return response.data.folder;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch folder',
        isLoading: false,
      });
      throw error;
    }
  },

  createFolder: async (folderData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await foldersService.createFolder(folderData);
      if (response.success) {
        const newFolder = response.data.folder;
        set((state) => ({
          folders: [...state.folders, newFolder],
          isLoading: false,
        }));
        return newFolder;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to create folder',
        isLoading: false,
      });
      throw error;
    }
  },

  updateFolder: async (folderId, folderData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await foldersService.updateFolder(folderId, folderData);
      if (response.success) {
        const updatedFolder = response.data.folder;
        set((state) => ({
          folders: state.folders.map((folder) =>
            folder._id === folderId ? updatedFolder : folder
          ),
          currentFolder:
            state.currentFolder?._id === folderId
              ? updatedFolder
              : state.currentFolder,
          isLoading: false,
        }));
        return updatedFolder;
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to update folder',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteFolder: async (folderId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await foldersService.deleteFolder(folderId);
      if (response.success) {
        set((state) => ({
          folders: state.folders.filter((folder) => folder._id !== folderId),
          currentFolder:
            state.currentFolder?._id === folderId ? null : state.currentFolder,
          isLoading: false,
        }));
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to delete folder',
        isLoading: false,
      });
      throw error;
    }
  },

  fetchBreadcrumb: async (folderId, childId = null) => {
    try {
      const response = await foldersService.getFolderBreadcrumb(folderId, childId);
      if (response.success) {
        set({ breadcrumb: response.data.breadcrumb });
      }
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch breadcrumb',
      });
    }
  },

  clearError: () => set({ error: null }),

  setCurrentFolder: (folder) => set({ currentFolder: folder }),

  clearCurrentFolder: () => set({ currentFolder: null }),

  setBreadcrumb: (breadcrumb) => set({ breadcrumb }),

  clearBreadcrumb: () => set({ breadcrumb: [] }),

  // Helper methods
  getRootFolders: () => {
    const { folders } = get();
    return folders.filter((folder) => !folder.parentFolder);
  },

  getSubfolders: (parentId) => {
    const { folders } = get();
    return folders.filter((folder) => folder.parentFolder === parentId);
  },

  getFolderById: (folderId) => {
    const { folders } = get();
    return folders.find((folder) => folder._id === folderId);
  },

  // Build folder tree structure
  getFolderTree: () => {
    const { folders } = get();
    
    const buildTree = (parentId = null) => {
      return folders
        .filter((folder) => folder.parentFolder === parentId)
        .map((folder) => ({
          ...folder,
          children: buildTree(folder._id),
        }));
    };

    return buildTree();
  },

  getFilteredFolders: ({ searchTerm = '' }) => {
    const { folders } = get();
    if (!searchTerm) return folders;
    
    const searchLower = searchTerm.toLowerCase();
    return folders.filter((folder) => {
      return (
        folder.name.toLowerCase().includes(searchLower) ||
        (folder.description && folder.description.toLowerCase().includes(searchLower))
      );
    });
  },
}));