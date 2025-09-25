import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  IconButton,
  Avatar,
  Divider,
  Paper,
  Stack,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Add as AddIcon,
  Note as NoteIcon,
  Folder as FolderIcon,
  PushPin as PinIcon,
  Archive as ArchiveIcon,
  TrendingUp as TrendingIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore.js';
import { useNotesStore } from '../store/notesStore.js';
import { useFoldersStore } from '../store/foldersStore.js';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import { formatRelativeTime, getInitials, truncateText } from '../utils/helpers.js';

const Dashboard = () => {
  const { childId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const { isParent, isChild, getChildren } = useAuthStore();
  const { 
    notes, 
    isLoading: notesLoading, 
    error: notesError, 
    fetchNotes,
    getPinnedNotes,
    getActiveNotes 
  } = useNotesStore();
  const { 
    folders, 
    isLoading: foldersLoading, 
    error: foldersError, 
    fetchFolders 
  } = useFoldersStore();

  const [selectedChild, setSelectedChild] = useState(null);
  
  const userChildren = getChildren();
  const isViewingChild = childId && isParent();

  useEffect(() => {
    // If viewing a specific child's dashboard
    if (isViewingChild) {
      const child = userChildren.find(c => c._id === childId);
      setSelectedChild(child);
    }

    // Fetch data
    fetchNotes(isViewingChild ? childId : null);
    fetchFolders(isViewingChild ? childId : null);
  }, [childId, fetchNotes, fetchFolders, isViewingChild, userChildren]);

  const pinnedNotes = getPinnedNotes();
  const recentNotes = getActiveNotes().slice(0, 6);
  const recentFolders = folders.slice(0, 4);

  if (notesLoading || foldersLoading) {
    return (
      <Layout>
        <LoadingSpinner message="Loading dashboard..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <Box>
        {/* Header */}
        <Box mb={6}>
          <Box 
            sx={{ 
              background: `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.secondary.main}10 100%)`,
              borderRadius: 4,
              p: 4,
              mb: 3,
            }}
          >
            <Stack spacing={2}>
              <Typography 
                variant="h3" 
                component="h1" 
                fontWeight="700" 
                sx={{ 
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {isViewingChild ? `${selectedChild?.name}'s Dashboard` : 'Welcome to Your Dashboard'}
              </Typography>
              
              {isViewingChild && selectedChild && (
                <Paper 
                  elevation={0} 
                  sx={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: 2, 
                    p: 2, 
                    backgroundColor: 'white',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'grey.100',
                    width: 'fit-content',
                  }}
                >
                  <Avatar 
                    sx={{ 
                      bgcolor: 'primary.main', 
                      width: 48, 
                      height: 48,
                      fontSize: '1.2rem',
                      fontWeight: 600,
                    }}
                  >
                    {getInitials(selectedChild.name)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={600}>
                      {selectedChild.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedChild.email} • Student Account
                    </Typography>
                  </Box>
                </Paper>
              )}

              <Typography 
                variant="h6" 
                color="text.secondary" 
                sx={{ 
                  fontWeight: 400,
                  maxWidth: '600px',
                }}
              >
                {isViewingChild 
                  ? `Monitor ${selectedChild?.name}'s notes, track progress, and provide guidance.`
                  : isChild() 
                    ? 'Organize your thoughts, create amazing notes, and achieve your learning goals.'
                    : 'Manage your family\'s notes and support your children\'s educational journey.'
                }
              </Typography>
            </Stack>
          </Box>
        </Box>

        {/* Error Messages */}
        {notesError && <ErrorMessage error={notesError} />}
        {foldersError && <ErrorMessage error={foldersError} />}

        {/* Quick Stats */}
        <Grid container spacing={3} mb={6}>
          <Grid item xs={12} sm={6} md={3}>
            <Card 
              elevation={0}
              sx={{ 
                height: '100%',
                border: '1px solid',
                borderColor: 'grey.100',
                borderRadius: 3,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                  borderColor: 'primary.200',
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    }}
                  >
                    <NoteIcon sx={{ color: 'primary.main', fontSize: 24 }} />
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="h3" component="div" fontWeight="700" color="primary.main">
                      {notes.length}
                    </Typography>
                    <Typography color="text.secondary" variant="body2" fontWeight={500}>
                      Total Notes
                    </Typography>
                  </Box>
                </Stack>
                <Box display="flex" alignItems="center" gap={1}>
                  <TrendingIcon sx={{ color: 'success.main', fontSize: 16 }} />
                  <Typography variant="caption" color="success.main" fontWeight={600}>
                    +{recentNotes.length} recent
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card 
              elevation={0}
              sx={{ 
                height: '100%',
                border: '1px solid',
                borderColor: 'grey.100',
                borderRadius: 3,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                  borderColor: 'secondary.200',
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                    }}
                  >
                    <FolderIcon sx={{ color: 'secondary.main', fontSize: 24 }} />
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="h3" component="div" fontWeight="700" color="secondary.main">
                      {folders.length}
                    </Typography>
                    <Typography color="text.secondary" variant="body2" fontWeight={500}>
                      Folders
                    </Typography>
                  </Box>
                </Stack>
                <Box display="flex" alignItems="center" gap={1}>
                  <ScheduleIcon sx={{ color: 'info.main', fontSize: 16 }} />
                  <Typography variant="caption" color="info.main" fontWeight={600}>
                    Organized
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card 
              elevation={0}
              sx={{ 
                height: '100%',
                border: '1px solid',
                borderColor: 'grey.100',
                borderRadius: 3,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                  borderColor: 'warning.200',
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      backgroundColor: alpha(theme.palette.warning.main, 0.1),
                    }}
                  >
                    <PinIcon sx={{ color: 'warning.main', fontSize: 24 }} />
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="h3" component="div" fontWeight="700" color="warning.main">
                      {pinnedNotes.length}
                    </Typography>
                    <Typography color="text.secondary" variant="body2" fontWeight={500}>
                      Pinned
                    </Typography>
                  </Box>
                </Stack>
                <Box display="flex" alignItems="center" gap={1}>
                  <PinIcon sx={{ color: 'warning.main', fontSize: 16 }} />
                  <Typography variant="caption" color="warning.main" fontWeight={600}>
                    Important
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {isChild() && !isViewingChild && (
            <Grid item xs={12} sm={6} md={3}>
              <Card 
                elevation={0}
                sx={{ 
                  height: '100%',
                  border: '2px dashed',
                  borderColor: 'primary.200',
                  borderRadius: 3,
                  backgroundColor: alpha(theme.palette.primary.main, 0.02),
                  transition: 'all 0.3s ease-in-out',
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    borderColor: 'primary.main',
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                  },
                }}
                onClick={() => navigate('/notes/new')}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      display: 'inline-flex',
                      mb: 2,
                    }}
                  >
                    <AddIcon sx={{ color: 'primary.main', fontSize: 32 }} />
                  </Box>
                  <Typography variant="h6" fontWeight={600} color="primary.main" gutterBottom>
                    Create Note
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Start writing your ideas
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>

        <Grid container spacing={4}>
          {/* Pinned Notes */}
          {pinnedNotes.length > 0 && (
            <Grid item xs={12}>
              <Card 
                elevation={0}
                sx={{ 
                  border: '1px solid',
                  borderColor: 'grey.100',
                  borderRadius: 3,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 2,
                          backgroundColor: alpha(theme.palette.warning.main, 0.1),
                        }}
                      >
                        <PinIcon sx={{ color: 'warning.main', fontSize: 20 }} />
                      </Box>
                      <Typography variant="h5" component="h2" fontWeight={600}>
                        Pinned Notes
                      </Typography>
                    </Box>
                    <Button 
                      variant="outlined"
                      size="small" 
                      onClick={() => navigate('/notes?pinned=true')}
                      sx={{ borderRadius: 2 }}
                    >
                      View All Pinned
                    </Button>
                  </Stack>
                  
                  <Grid container spacing={3}>
                    {pinnedNotes.slice(0, 4).map((note) => (
                      <Grid item xs={12} sm={6} lg={3} key={note._id}>
                        <Card 
                          elevation={0}
                          sx={{ 
                            cursor: 'pointer',
                            border: '1px solid',
                            borderColor: 'grey.200',
                            borderRadius: 2,
                            transition: 'all 0.3s ease-in-out',
                            position: 'relative',
                            overflow: 'visible',
                            '&:hover': { 
                              transform: 'translateY(-8px) scale(1.02)',
                              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                              borderColor: note.color,
                            },
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              height: 4,
                              backgroundColor: note.color,
                              borderRadius: '8px 8px 0 0',
                            },
                          }}
                          onClick={() => navigate(`/notes/${note._id}`)}
                        >
                          <CardContent sx={{ p: 3 }}>
                            <Box display="flex" justifyContent="between" alignItems="flex-start" mb={2}>
                              <Typography 
                                variant="h6" 
                                fontWeight={600}
                                sx={{ 
                                  lineHeight: 1.3,
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                }}
                              >
                                {note.title}
                              </Typography>
                              <PinIcon 
                                sx={{ 
                                  color: 'warning.main', 
                                  fontSize: 18,
                                  ml: 1,
                                  flexShrink: 0,
                                }} 
                              />
                            </Box>
                            <Typography 
                              variant="body2" 
                              color="text.secondary"
                              sx={{ 
                                mb: 2,
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                lineHeight: 1.5,
                              }}
                            >
                              {note.content}
                            </Typography>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                {formatRelativeTime(note.updatedAt)}
                              </Typography>
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  backgroundColor: note.color,
                                }}
                              />
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Recent Notes */}
          <Grid item xs={12} md={8}>
            <Card 
              elevation={0}
              sx={{ 
                height: '100%',
                border: '1px solid',
                borderColor: 'grey.100',
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      }}
                    >
                      <NoteIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" component="h2" fontWeight={600}>
                      Recent Notes
                    </Typography>
                  </Box>
                  <Button 
                    variant="outlined"
                    size="small" 
                    onClick={() => navigate('/notes')}
                    sx={{ borderRadius: 2 }}
                  >
                    View All Notes
                  </Button>
                </Stack>
                
                {recentNotes.length === 0 ? (
                  <Paper 
                    elevation={0}
                    sx={{ 
                      textAlign: 'center', 
                      py: 6, 
                      backgroundColor: 'grey.25',
                      borderRadius: 3,
                      border: '1px dashed',
                      borderColor: 'grey.200',
                    }}
                  >
                    <NoteIcon sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" fontWeight={500} gutterBottom>
                      {isChild() && !isViewingChild 
                        ? 'Ready to start writing?' 
                        : 'No notes available'
                      }
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      {isChild() && !isViewingChild 
                        ? 'Create your first note and start organizing your thoughts!' 
                        : 'Notes will appear here once created.'
                      }
                    </Typography>
                    {isChild() && !isViewingChild && (
                      <Button
                        variant="contained"
                        size="large"
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/notes/new')}
                        sx={{ borderRadius: 2 }}
                      >
                        Create Your First Note
                      </Button>
                    )}
                  </Paper>
                ) : (
                  <Stack spacing={2}>
                    {recentNotes.map((note) => (
                      <Paper
                        key={note._id}
                        elevation={0}
                        sx={{
                          p: 3,
                          cursor: 'pointer',
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: 'grey.100',
                          transition: 'all 0.2s ease-in-out',
                          position: 'relative',
                          overflow: 'hidden',
                          '&:hover': { 
                            borderColor: note.color,
                            transform: 'translateX(8px)',
                            backgroundColor: alpha(note.color, 0.02),
                          },
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: 4,
                            backgroundColor: note.color,
                            opacity: 0.7,
                          },
                        }}
                        onClick={() => navigate(`/notes/${note._id}`)}
                      >
                        <Stack direction="row" alignItems="center" spacing={3}>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Stack direction="row" alignItems="center" spacing={2} mb={1}>
                              <Typography 
                                variant="h6" 
                                fontWeight={600}
                                sx={{ flex: 1 }}
                                noWrap
                              >
                                {note.title}
                              </Typography>
                              <Stack direction="row" spacing={1}>
                                {note.isPinned && (
                                  <Chip
                                    icon={<PinIcon />}
                                    label="Pinned"
                                    size="small"
                                    color="warning"
                                    variant="outlined"
                                    sx={{ fontSize: '0.7rem', height: 24 }}
                                  />
                                )}
                                {note.isArchived && (
                                  <Chip
                                    icon={<ArchiveIcon />}
                                    label="Archived"
                                    size="small"
                                    color="default"
                                    variant="outlined"
                                    sx={{ fontSize: '0.7rem', height: 24 }}
                                  />
                                )}
                              </Stack>
                            </Stack>
                            <Typography 
                              variant="body2" 
                              color="text.secondary"
                              sx={{ mb: 2, lineHeight: 1.6 }}
                              noWrap
                            >
                              {note.content}
                            </Typography>
                            <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap">
                              <Stack direction="row" spacing={1}>
                                {note.tags.slice(0, 3).map((tag) => (
                                  <Chip
                                    key={tag}
                                    label={tag}
                                    size="small"
                                    variant="outlined"
                                    sx={{ fontSize: '0.7rem', height: 20 }}
                                  />
                                ))}
                                {note.tags.length > 3 && (
                                  <Typography variant="caption" color="text.secondary">
                                    +{note.tags.length - 3} more tags
                                  </Typography>
                                )}
                              </Stack>
                            </Stack>
                          </Box>
                          <Typography 
                            variant="caption" 
                            color="text.secondary" 
                            fontWeight={500}
                            sx={{ whiteSpace: 'nowrap' }}
                          >
                            {formatRelativeTime(note.updatedAt)}
                          </Typography>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Folders */}
          <Grid item xs={12} md={4}>
            <Card 
              elevation={0}
              sx={{ 
                height: '100%',
                border: '1px solid',
                borderColor: 'grey.100',
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                      }}
                    >
                      <FolderIcon sx={{ color: 'secondary.main', fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" component="h2" fontWeight={600}>
                      Folders
                    </Typography>
                  </Box>
                  <Button 
                    variant="outlined"
                    size="small" 
                    onClick={() => navigate('/folders')}
                    sx={{ borderRadius: 2 }}
                  >
                    View All
                  </Button>
                </Stack>
                
                {recentFolders.length === 0 ? (
                  <Paper 
                    elevation={0}
                    sx={{ 
                      textAlign: 'center', 
                      py: 4, 
                      backgroundColor: 'grey.25',
                      borderRadius: 3,
                      border: '1px dashed',
                      borderColor: 'grey.200',
                    }}
                  >
                    <FolderIcon sx={{ fontSize: 48, color: 'grey.300', mb: 2 }} />
                    <Typography variant="subtitle1" color="text.secondary" fontWeight={500} gutterBottom>
                      No folders yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Organize your notes into folders
                    </Typography>
                  </Paper>
                ) : (
                  <Stack spacing={2}>
                    {recentFolders.map((folder) => (
                      <Paper
                        key={folder._id}
                        elevation={0}
                        sx={{
                          p: 3,
                          cursor: 'pointer',
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: 'grey.100',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': { 
                            borderColor: folder.color,
                            backgroundColor: alpha(folder.color, 0.02),
                            transform: 'translateY(-2px)',
                          }
                        }}
                        onClick={() => navigate(`/folders/${folder._id}`)}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <FolderIcon sx={{ color: folder.color, fontSize: 24 }} />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography 
                              variant="subtitle1" 
                              fontWeight={600}
                              noWrap
                            >
                              {folder.name}
                            </Typography>
                            {folder.description && (
                              <Typography 
                                variant="body2" 
                                color="text.secondary"
                                noWrap
                                sx={{ fontSize: '0.8rem' }}
                              >
                                {folder.description}
                              </Typography>
                            )}
                            <Typography 
                              variant="caption" 
                              color="text.secondary" 
                              fontWeight={500}
                              sx={{ display: 'block', mt: 0.5 }}
                            >
                              {formatRelativeTime(folder.updatedAt)}
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Layout>
  );
};

export default Dashboard;