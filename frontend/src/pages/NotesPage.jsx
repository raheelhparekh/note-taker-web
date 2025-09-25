import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  IconButton,
  InputBase,
  FormControl,
  Select,
  MenuItem,
  Fab,
  Menu,
  Divider,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  PushPin as PinIcon,
  Archive as ArchiveIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  MoreVert as MoreVertIcon,
  PushPinOutlined as UnpinIcon,
  UnarchiveOutlined as UnarchiveIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore.js';
import { useNotesStore } from '../store/notesStore.js';
import { useFoldersStore } from '../store/foldersStore.js';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Modal from '../components/ui/Modal.jsx';
import { formatRelativeTime, truncateText } from '../utils/helpers.js';
import { useSearch } from '../hooks/useSearch.js';

const NotesPage = () => {
  const { childId, folderId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isParent, isChild, getChildren } = useAuthStore();
  
  const {
    isLoading,
    error,
    fetchNotes,
    deleteNote,
    togglePin,
    toggleArchive,
    getFilteredNotes,
  } = useNotesStore();
  
  const { folders, fetchFolders } = useFoldersStore();

  // State
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterBy, setFilterBy] = useState('all');
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Search functionality
  const { searchTerm, setSearchTerm, debouncedSearchTerm } = useSearch('');

  const userChildren = getChildren();
  const isViewingChild = childId && isParent();
  const selectedChild = isViewingChild ? userChildren.find(c => c._id === childId) : null;

  // Filter from URL params
  const pinnedFilter = searchParams.get('pinned') === 'true';
  const archivedFilter = searchParams.get('archived') === 'true';

  useEffect(() => {
    fetchNotes(isViewingChild ? childId : null);
    fetchFolders(isViewingChild ? childId : null);
  }, [childId, fetchNotes, fetchFolders, isViewingChild]);

  // Apply filters and search
  const filteredAndSortedNotes = useMemo(() => {
    let filtered = getFilteredNotes({
      searchTerm: debouncedSearchTerm,
      folderId: folderId || (selectedFolder === 'all' ? null : selectedFolder),
      isPinned: pinnedFilter ? true : undefined,
      isArchived: archivedFilter ? true : filterBy === 'archived' ? true : filterBy === 'active' ? false : undefined,
    });

    // Sort notes
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'title' || sortBy === 'content') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      } else if (sortBy === 'updatedAt' || sortBy === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [
    getFilteredNotes,
    debouncedSearchTerm,
    folderId,
    selectedFolder,
    pinnedFilter,
    archivedFilter,
    filterBy,
    sortBy,
    sortOrder,
  ]);

  const handleMenuClick = (event, note) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedNote(note);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedNote(null);
  };

  const handlePin = async () => {
    if (selectedNote) {
      await togglePin(selectedNote._id);
      handleMenuClose();
    }
  };

  const handleArchive = async () => {
    if (selectedNote) {
      await toggleArchive(selectedNote._id);
      handleMenuClose();
    }
  };

  const handleDelete = () => {
    setShowDeleteModal(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (selectedNote) {
      await deleteNote(selectedNote._id);
      setShowDeleteModal(false);
      setSelectedNote(null);
    }
  };

  const handleEdit = () => {
    if (selectedNote) {
      navigate(`/notes/${selectedNote._id}/edit`);
      handleMenuClose();
    }
  };

  const handleView = () => {
    if (selectedNote) {
      navigate(`/notes/${selectedNote._id}`);
      handleMenuClose();
    }
  };

  const canEdit = !isViewingChild; // Can edit own notes, but not child's notes when viewing as parent

  if (isLoading) {
    return (
      <Layout>
        <LoadingSpinner message="Loading notes..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <Box>
        {/* Header */}
        <Box mb={4}>
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
            {folderId ? 'Folder Notes' : 
             pinnedFilter ? 'Pinned Notes' : 
             archivedFilter ? 'Archived Notes' :
             isViewingChild ? `${selectedChild?.name}'s Notes` : 'My Notes'}
          </Typography>
          
          <Typography variant="body1" color="text.secondary">
            {isViewingChild 
              ? `View ${selectedChild?.name}'s notes and help them organize their thoughts.`
              : 'Organize your thoughts, create notes, and manage your ideas.'
            }
          </Typography>
        </Box>

        {error && <ErrorMessage error={error} />}

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              {/* Search */}
              <Grid item xs={12} sm={6} md={4}>
                <Box display="flex" alignItems="center" sx={{ bgcolor: 'grey.100', borderRadius: 1, px: 2, py: 1 }}>
                  <SearchIcon sx={{ color: 'grey.500', mr: 1 }} />
                  <InputBase
                    placeholder="Search notes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ flex: 1 }}
                  />
                </Box>
              </Grid>

              {/* Folder Filter */}
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <Select
                    value={selectedFolder}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    displayEmpty
                  >
                    <MenuItem value="all">All Folders</MenuItem>
                    {folders.map((folder) => (
                      <MenuItem key={folder._id} value={folder._id}>
                        {folder.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Status Filter */}
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <Select
                    value={filterBy}
                    onChange={(e) => setFilterBy(e.target.value)}
                    startAdornment={<FilterIcon sx={{ mr: 1, fontSize: 20 }} />}
                  >
                    <MenuItem value="all">All Notes</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="pinned">Pinned</MenuItem>
                    <MenuItem value="archived">Archived</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Sort Options */}
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <Select
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [field, order] = e.target.value.split('-');
                      setSortBy(field);
                      setSortOrder(order);
                    }}
                    startAdornment={<SortIcon sx={{ mr: 1, fontSize: 20 }} />}
                  >
                    <MenuItem value="updatedAt-desc">Latest</MenuItem>
                    <MenuItem value="updatedAt-asc">Oldest</MenuItem>
                    <MenuItem value="title-asc">Title A-Z</MenuItem>
                    <MenuItem value="title-desc">Title Z-A</MenuItem>
                    <MenuItem value="createdAt-desc">Recently Created</MenuItem>
                    <MenuItem value="createdAt-asc">First Created</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <Typography variant="body2" color="text.secondary">
                  {filteredAndSortedNotes.length} {filteredAndSortedNotes.length === 1 ? 'note' : 'notes'}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Notes Grid */}
        {filteredAndSortedNotes.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={8}>
                <SearchIcon sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  {debouncedSearchTerm 
                    ? 'No notes found matching your search'
                    : filterBy === 'archived'
                      ? 'No archived notes'
                      : filterBy === 'pinned'
                        ? 'No pinned notes'
                        : 'No notes yet'
                  }
                </Typography>
                {!debouncedSearchTerm && filterBy === 'all' && canEdit && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/notes/new')}
                    sx={{ mt: 2 }}
                  >
                    Create Your First Note
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {filteredAndSortedNotes.map((note) => (
              <Grid item xs={12} sm={6} md={4} key={note._id}>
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
                    borderLeft: `4px solid ${note.color}`,
                  }}
                  onClick={() => navigate(`/notes/${note._id}`)}
                >
                  <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                    {/* Header */}
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography 
                        variant="h6" 
                        component="h3" 
                        fontWeight="bold"
                        sx={{ 
                          color: note.color,
                          wordBreak: 'break-word',
                          flexGrow: 1,
                          mr: 1
                        }}
                      >
                        {truncateText(note.title, 60)}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuClick(e, note)}
                        sx={{ mt: -1 }}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    {/* Content */}
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ mb: 2, wordBreak: 'break-word' }}
                    >
                      {truncateText(note.content, 120)}
                    </Typography>

                    {/* Tags */}
                    {note.tags.length > 0 && (
                      <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                        {note.tags.slice(0, 3).map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.7rem' }}
                          />
                        ))}
                        {note.tags.length > 3 && (
                          <Typography variant="caption" color="text.secondary">
                            +{note.tags.length - 3}
                          </Typography>
                        )}
                      </Box>
                    )}

                    {/* Footer */}
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="caption" color="text.secondary">
                        {formatRelativeTime(note.updatedAt)}
                      </Typography>
                      <Box display="flex" gap={0.5}>
                        {note.isPinned && <PinIcon fontSize="small" color="primary" />}
                        {note.isArchived && <ArchiveIcon fontSize="small" color="disabled" />}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Floating Action Button */}
        {canEdit && (
          <Fab
            color="primary"
            aria-label="add note"
            onClick={() => navigate('/notes/new')}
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
          <MenuItem onClick={handleView}>
            <ListItemIcon>
              <ViewIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>View</ListItemText>
          </MenuItem>
          
          {canEdit && (
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Edit</ListItemText>
            </MenuItem>
          )}

          {canEdit && <Divider />}

          {canEdit && (
            <MenuItem onClick={handlePin}>
              <ListItemIcon>
                {selectedNote?.isPinned ? (
                  <UnpinIcon fontSize="small" />
                ) : (
                  <PinIcon fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText>
                {selectedNote?.isPinned ? 'Unpin' : 'Pin'}
              </ListItemText>
            </MenuItem>
          )}

          {canEdit && (
            <MenuItem onClick={handleArchive}>
              <ListItemIcon>
                {selectedNote?.isArchived ? (
                  <UnarchiveIcon fontSize="small" />
                ) : (
                  <ArchiveIcon fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText>
                {selectedNote?.isArchived ? 'Unarchive' : 'Archive'}
              </ListItemText>
            </MenuItem>
          )}

          {canEdit && <Divider />}

          {canEdit && (
            <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>Delete</ListItemText>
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
            Are you sure you want to delete &quot;{selectedNote?.title}&quot;? This action cannot be undone.
          </Typography>
        </Modal>
      </Box>
    </Layout>
  );
};

export default NotesPage;