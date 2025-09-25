import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Avatar,
  Divider,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PushPin as PinIcon,
  Archive as ArchiveIcon,
  Share as ShareIcon,
  MoreVert as MoreVertIcon,
  PushPinOutlined as UnpinIcon,
  UnarchiveOutlined as UnarchiveIcon,
  Folder as FolderIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore.js';
import { useNotesStore } from '../store/notesStore.js';
import { useFoldersStore } from '../store/foldersStore.js';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Modal from '../components/ui/Modal.jsx';
import { formatDate, getInitials } from '../utils/helpers.js';

const NoteDetail = () => {
  const { id, childId } = useParams();
  const navigate = useNavigate();
  const { isParent, isChild, getChildren } = useAuthStore();
  
  const { 
    currentNote, 
    isLoading, 
    error, 
    fetchNote, 
    deleteNote, 
    togglePin, 
    toggleArchive 
  } = useNotesStore();
  
  const { fetchFolders, getFolderById } = useFoldersStore();

  const [anchorEl, setAnchorEl] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const userChildren = getChildren();
  const isViewingChild = childId && isParent();
  const selectedChild = isViewingChild ? userChildren.find(c => c._id === childId) : null;
  const canEdit = isChild(); // Only children can edit notes

  useEffect(() => {
    if (id) {
      fetchNote(id);
      fetchFolders(isViewingChild ? childId : null);
    }
  }, [id, childId, fetchNote, fetchFolders, isViewingChild]);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    navigate(`/notes/${id}/edit`);
    handleMenuClose();
  };

  const handlePin = async () => {
    if (currentNote) {
      await togglePin(currentNote._id);
      handleMenuClose();
    }
  };

  const handleArchive = async () => {
    if (currentNote) {
      await toggleArchive(currentNote._id);
      handleMenuClose();
    }
  };

  const handleDelete = () => {
    setShowDeleteModal(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (currentNote) {
      await deleteNote(currentNote._id);
      setShowDeleteModal(false);
      // Navigate back to notes list
      if (isViewingChild) {
        navigate(`/child/${childId}/notes`);
      } else {
        navigate('/notes');
      }
    }
  };

  const handleBack = () => {
    if (isViewingChild) {
      navigate(`/child/${childId}/notes`);
    } else {
      navigate('/notes');
    }
  };

  const folder = currentNote?.folder ? getFolderById(currentNote.folder._id || currentNote.folder) : null;

  if (isLoading) {
    return (
      <Layout>
        <LoadingSpinner message="Loading note..." />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <ErrorMessage error={error} />
        <Box mt={2}>
          <Button 
            startIcon={<ArrowBackIcon />} 
            onClick={handleBack}
          >
            Back to Notes
          </Button>
        </Box>
      </Layout>
    );
  }

  if (!currentNote) {
    return (
      <Layout>
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Note not found
          </Typography>
          <Button 
            startIcon={<ArrowBackIcon />} 
            onClick={handleBack}
          >
            Back to Notes
          </Button>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton onClick={handleBack}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h4" component="h1" fontWeight="bold">
              Note Details
            </Typography>
          </Box>
          
          <Box display="flex" alignItems="center" gap={1}>
            {canEdit && (
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEdit}
              >
                Edit
              </Button>
            )}
            <IconButton onClick={handleMenuClick}>
              <MoreVertIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Note Content */}
        <Card>
          <CardContent sx={{ p: 4 }}>
            {/* Title and Status Indicators */}
            <Box mb={3}>
              <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
                <Typography 
                  variant="h3" 
                  component="h2" 
                  fontWeight="bold"
                  sx={{ color: currentNote.color, flexGrow: 1, mr: 2 }}
                >
                  {currentNote.title}
                </Typography>
                <Box display="flex" gap={1}>
                  {currentNote.isPinned && (
                    <Chip
                      icon={<PinIcon />}
                      label="Pinned"
                      color="primary"
                      size="small"
                    />
                  )}
                  {currentNote.isArchived && (
                    <Chip
                      icon={<ArchiveIcon />}
                      label="Archived"
                      color="default"
                      size="small"
                    />
                  )}
                </Box>
              </Box>

              {/* Metadata */}
              <Box display="flex" flex-wrap="wrap" gap={2} mb={3}>
                <Typography variant="body2" color="text.secondary">
                  Created: {formatDate(currentNote.createdAt)}
                </Typography>
                {currentNote.updatedAt !== currentNote.createdAt && (
                  <Typography variant="body2" color="text.secondary">
                    Updated: {formatDate(currentNote.updatedAt)}
                  </Typography>
                )}
                {folder && (
                  <Box display="flex" alignItems="center" gap={1}>
                    <FolderIcon fontSize="small" sx={{ color: folder.color }} />
                    <Typography variant="body2" color="text.secondary">
                      {folder.name}
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Author Info (for parent viewing child's note) */}
              {isViewingChild && selectedChild && (
                <Box display="flex" alignItems="center" gap={2} mb={3}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                    {getInitials(selectedChild.name)}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {selectedChild.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Author
                    </Typography>
                  </Box>
                </Box>
              )}

              <Divider />
            </Box>

            {/* Content */}
            <Box mb={4}>
              <Typography 
                variant="body1" 
                sx={{ 
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.7,
                  fontSize: '1.1rem',
                }}
              >
                {currentNote.content}
              </Typography>
            </Box>

            {/* Tags */}
            {currentNote.tags.length > 0 && (
              <Box mb={3}>
                <Typography variant="subtitle2" gutterBottom color="text.secondary">
                  Tags
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {currentNote.tags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      variant="outlined"
                      size="small"
                      onClick={() => {
                        if (isViewingChild) {
                          navigate(`/child/${childId}/notes?search=${encodeURIComponent(tag)}`);
                        } else {
                          navigate(`/notes?search=${encodeURIComponent(tag)}`);
                        }
                      }}
                      sx={{ cursor: 'pointer' }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Additional Note Info */}
            <Divider sx={{ mb: 3 }} />
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="caption" color="text.secondary">
                Note ID: {currentNote._id}
              </Typography>
              {canEdit && (
                <Button
                  variant="text"
                  size="small"
                  startIcon={<ShareIcon />}
                  onClick={() => {
                    // Copy note URL to clipboard
                    navigator.clipboard.writeText(window.location.href);
                    // You could add a snackbar notification here
                  }}
                >
                  Share Link
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>

        {/* Context Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          PaperProps={{
            sx: { minWidth: 200 }
          }}
        >
          {canEdit && (
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Edit Note</ListItemText>
            </MenuItem>
          )}

          {canEdit && (
            <MenuItem onClick={handlePin}>
              <ListItemIcon>
                {currentNote.isPinned ? (
                  <UnpinIcon fontSize="small" />
                ) : (
                  <PinIcon fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText>
                {currentNote.isPinned ? 'Unpin Note' : 'Pin Note'}
              </ListItemText>
            </MenuItem>
          )}

          {canEdit && (
            <MenuItem onClick={handleArchive}>
              <ListItemIcon>
                {currentNote.isArchived ? (
                  <UnarchiveIcon fontSize="small" />
                ) : (
                  <ArchiveIcon fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText>
                {currentNote.isArchived ? 'Unarchive Note' : 'Archive Note'}
              </ListItemText>
            </MenuItem>
          )}

          <MenuItem onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            handleMenuClose();
          }}>
            <ListItemIcon>
              <ShareIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Copy Link</ListItemText>
          </MenuItem>

          {canEdit && <Divider />}

          {canEdit && (
            <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>Delete Note</ListItemText>
            </MenuItem>
          )}
        </Menu>

        {/* Delete Confirmation Modal */}
        <Modal
          open={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete Note"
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
            Are you sure you want to delete &quot;{currentNote.title}&quot;? This action cannot be undone.
          </Typography>
        </Modal>
      </Box>
    </Layout>
  );
};

export default NoteDetail;