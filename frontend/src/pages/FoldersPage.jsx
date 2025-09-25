import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  InputBase,
  TextField,
  Fab,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Folder as FolderIcon,
  Note as NoteIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  FolderOpen as FolderOpenIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore.js';
import { useFoldersStore } from '../store/foldersStore.js';
import { useNotesStore } from '../store/notesStore.js';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Modal from '../components/ui/Modal.jsx';
import { formatRelativeTime } from '../utils/helpers.js';
import { useSearch } from '../hooks/useSearch.js';

const FoldersPage = () => {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { isParent, isChild, getChildren } = useAuthStore();
  
  const {
    isLoading,
    error,
    fetchFolders,
    createFolder,
    deleteFolder,
    getFilteredFolders,
  } = useFoldersStore();

  const { getNotesInFolder } = useNotesStore();

  // State
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Search functionality
  const { searchTerm, setSearchTerm, debouncedSearchTerm } = useSearch('');

  const userChildren = getChildren();
  const isViewingChild = childId && isParent();
  const selectedChild = isViewingChild ? userChildren.find(c => c._id === childId) : null;
  const canEdit = !isViewingChild; // Can edit own folders, but not child's folders when viewing as parent

  useEffect(() => {
    fetchFolders(isViewingChild ? childId : null);
  }, [childId, fetchFolders, isViewingChild]);

  // Filter folders based on search
  const filteredFolders = getFilteredFolders({
    searchTerm: debouncedSearchTerm,
  });

  const handleMenuClick = (event, folder) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedFolder(folder);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedFolder(null);
  };

  const handleEdit = () => {
    if (selectedFolder) {
      if (isViewingChild) {
        navigate(`/child/${childId}/folders/${selectedFolder._id}/edit`);
      } else {
        navigate(`/folders/${selectedFolder._id}/edit`);
      }
      handleMenuClose();
    }
  };

  const handleDelete = () => {
    setShowDeleteModal(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (selectedFolder) {
      await deleteFolder(selectedFolder._id);
      setShowDeleteModal(false);
      setSelectedFolder(null);
    }
  };

  const handleFolderClick = (folder) => {
    if (isViewingChild) {
      navigate(`/child/${childId}/notes?folderId=${folder._id}`);
    } else {
      navigate(`/notes?folderId=${folder._id}`);
    }
  };

  const handleCreateFolder = () => {
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async () => {
    if (!newFolderName.trim()) return;
    
    try {
      await createFolder({
        name: newFolderName.trim(),
        parentId: null, // Top level folder
      });
      setNewFolderName('');
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create folder:', error);
    }
  };

  const handleCreateCancel = () => {
    setNewFolderName('');
    setShowCreateModal(false);
  };

  if (isLoading) {
    return (
      <Layout>
        <LoadingSpinner message="Loading folders..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <Box>
        {/* Header */}
        <Box mb={4}>
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
            {isViewingChild ? `${selectedChild?.name}'s Folders` : 'My Folders'}
          </Typography>
          
          <Typography variant="body1" color="text.secondary">
            {isViewingChild 
              ? `Explore ${selectedChild?.name}'s note organization system.`
              : 'Organize your notes with folders and keep everything structured.'
            }
          </Typography>
        </Box>

        {error && <ErrorMessage error={error} />}

        {/* Search Bar */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box display="flex" alignItems="center" sx={{ bgcolor: 'grey.100', borderRadius: 1, px: 2, py: 1, flexGrow: 1, maxWidth: 400 }}>
                <SearchIcon sx={{ color: 'grey.500', mr: 1 }} />
                <InputBase
                  placeholder="Search folders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{ flex: 1 }}
                />
              </Box>
              
              <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                {filteredFolders.length} {filteredFolders.length === 1 ? 'folder' : 'folders'}
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Folders Grid */}
        {filteredFolders.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={8}>
                <FolderIcon sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  {debouncedSearchTerm 
                    ? 'No folders found matching your search'
                    : 'No folders yet'
                  }
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {debouncedSearchTerm 
                    ? `Try searching for something else.`
                    : isViewingChild
                      ? `${selectedChild?.name} hasn't created any folders yet.`
                      : 'Create folders to organize your notes better.'
                  }
                </Typography>
                {!debouncedSearchTerm && canEdit && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleCreateFolder}
                  >
                    Create Your First Folder
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {filteredFolders.map((folder) => {
              const notesCount = getNotesInFolder(folder._id).length;
              
              return (
                <Grid item xs={12} sm={6} md={4} key={folder._id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        boxShadow: 4,
                        transform: 'translateY(-2px)',
                      },
                      borderLeft: `4px solid ${folder.color}`,
                    }}
                    onClick={() => handleFolderClick(folder)}
                  >
                    <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                      {/* Header */}
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                          <FolderIcon sx={{ color: folder.color, fontSize: 28 }} />
                          <Typography 
                            variant="h6" 
                            component="h3" 
                            fontWeight="bold"
                            sx={{ 
                              color: folder.color,
                              wordBreak: 'break-word',
                            }}
                          >
                            {folder.name}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuClick(e, folder)}
                          sx={{ mt: -1 }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Box>

                      {/* Description */}
                      {folder.description && (
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ mb: 2, wordBreak: 'break-word' }}
                        >
                          {folder.description}
                        </Typography>
                      )}

                      {/* Stats */}
                      <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <NoteIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {notesCount} {notesCount === 1 ? 'note' : 'notes'}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Footer */}
                      <Box display="flex" justifyContent="between" alignItems="center">
                        <Typography variant="caption" color="text.secondary">
                          Updated {formatRelativeTime(folder.updatedAt)}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* Floating Action Button */}
        {canEdit && (
          <Fab
            color="primary"
            aria-label="add folder"
            onClick={handleCreateFolder}
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1000,
            }}
          >
            <AddIcon />
          </Fab>
        )}

        {/* Context Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          PaperProps={{
            sx: { minWidth: 200 }
          }}
        >
          <MenuItem onClick={() => {
            if (selectedFolder) {
              handleFolderClick(selectedFolder);
            }
            handleMenuClose();
          }}>
            <ListItemIcon>
              <FolderOpenIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Open Folder</ListItemText>
          </MenuItem>

          {canEdit && (
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Edit Folder</ListItemText>
            </MenuItem>
          )}

          {canEdit && <Divider />}

          {canEdit && (
            <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>Delete Folder</ListItemText>
            </MenuItem>
          )}
        </Menu>

        {/* Create Folder Modal */}
        <Modal
          open={showCreateModal}
          onClose={handleCreateCancel}
          title="Create New Folder"
          actions={
            <Box>
              <Button onClick={handleCreateCancel}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateSubmit}
                variant="contained"
                disabled={!newFolderName.trim()}
                sx={{ ml: 1 }}
              >
                Create
              </Button>
            </Box>
          }
        >
          <TextField
            label="Folder Name"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            fullWidth
            autoFocus
            onKeyPress={(e) => {
              if (e.key === 'Enter' && newFolderName.trim()) {
                handleCreateSubmit();
              }
            }}
            sx={{ mt: 1 }}
          />
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          open={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete Folder"
          actions={
            <Box>
              <Button onClick={() => setShowDeleteModal(false)}>
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                color="error"
                variant="contained"
                sx={{ ml: 1 }}
              >
                Delete
              </Button>
            </Box>
          }
        >
          <Typography>
            Are you sure you want to delete the folder &quot;{selectedFolder?.name}&quot;? 
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            This action cannot be undone. All notes in this folder will become unorganized.
          </Typography>
        </Modal>
      </Box>
    </Layout>
  );
};

export default FoldersPage;