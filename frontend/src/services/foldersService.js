import api from './api.js';

export const foldersService = {
  // Get all folders
  getFolders: async (childId = null) => {
    const params = childId ? `?childId=${childId}` : '';
    const response = await api.get(`/folders${params}`);
    return response.data;
  },

  // Get single folder with contents
  getFolder: async (folderId, childId = null) => {
    const params = childId ? `?childId=${childId}` : '';
    const response = await api.get(`/folders/${folderId}${params}`);
    return response.data;
  },

  // Create new folder
  createFolder: async (folderData) => {
    const response = await api.post('/folders', folderData);
    return response.data;
  },

  // Update folder
  updateFolder: async (folderId, folderData) => {
    const response = await api.put(`/folders/${folderId}`, folderData);
    return response.data;
  },

  // Delete folder
  deleteFolder: async (folderId) => {
    const response = await api.delete(`/folders/${folderId}`);
    return response.data;
  },

  // Get folder breadcrumb
  getFolderBreadcrumb: async (folderId, childId = null) => {
    const params = childId ? `?childId=${childId}` : '';
    const response = await api.get(`/folders/${folderId}/breadcrumb${params}`);
    return response.data;
  },
};