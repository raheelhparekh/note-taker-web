import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Card,
  CardContent,
  Grid,
  Paper,
  Stack,
  Container,
  alpha,
  useTheme,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  ColorLens as ColorIcon,
  PushPin as PinIcon,
  Folder as FolderIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore.js';
import { useNotesStore } from '../store/notesStore.js';
import { useFoldersStore } from '../store/foldersStore.js';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import { useForm } from '../hooks/useForm.js';

const NOTE_COLORS = [
  '#1976d2', // Blue
  '#388e3c', // Green  
  '#f57c00', // Orange
  '#d32f2f', // Red
  '#7b1fa2', // Purple
  '#455a64', // Blue Grey
  '#c2185b', // Pink
  '#00796b', // Teal
];

const CreateNote = () => {

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const theme = useTheme();
  const { isChild } = useAuthStore();
  const { createNote, isLoading, error } = useNotesStore();
  const { folders, fetchFolders } = useFoldersStore();

  const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]);
  const [isPinned, setIsPinned] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const canCreateNote = isChild(); // Only children can create notes  // Get folder from URL params
  const folderFromParams = searchParams.get('folder');

  const validateForm = (values) => {
    const errors = {};
    if (!values.title?.trim()) errors.title = 'Title is required';
    if (!values.content?.trim()) errors.content = 'Content is required';
    return errors;
  };

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldValue,
    validate: formValidate,
  } = useForm(
    {
      title: '',
      content: '',
      folder: folderFromParams || '',
      tags: [],
    },
    validateForm
  );

  useEffect(() => {
    // Fetch folders for current user (only children can create notes)
    if (canCreateNote) {
      fetchFolders();
    }
  }, [fetchFolders, canCreateNote]);

  useEffect(() => {
    // Set folder from URL params
    if (folderFromParams) {
      setFieldValue('folder', folderFromParams);
    }
  }, [folderFromParams, setFieldValue]);

  const handleBack = () => {
    navigate('/notes');
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !values.tags.includes(tag) && values.tags.length < 10) {
      setFieldValue('tags', [...values.tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFieldValue('tags', values.tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagInputKeyPress = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddTag();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    const isValid = formValidate();
    if (!isValid) {
      return;
    }

    const noteData = {
      ...values,
      folderId: values.folder, // Map folder field to folderId for backend
      color: selectedColor,
      isPinned,
    };

    // Remove the folder field to avoid confusion
    delete noteData.folder;

    try {
      const newNote = await createNote(noteData);
      if (newNote) {
        // Navigate to the new note
        navigate(`/notes/${newNote._id}`);
      }
    } catch (err) {
      console.error('Failed to create note:', err);
    }
  };

  if (!canCreateNote) {
    return (
      <Layout>
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            You don't have permission to create notes here.
          </Typography>
          <Button 
            startIcon={<ArrowBackIcon />} 
            onClick={() => navigate('/notes')}
          >
            Back to Notes
          </Button>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Container maxWidth="lg">
        {/* Header */}
        <Paper
          elevation={0}
          sx={{ 
            p: 3,
            mb: 4,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'grey.100',
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" spacing={2}>
              <IconButton
                onClick={handleBack}
                sx={{
                  bgcolor: 'white',
                  border: '1px solid',
                  borderColor: 'grey.200',
                  '&:hover': {
                    bgcolor: 'grey.50',
                  },
                }}
              >
                <ArrowBackIcon />
              </IconButton>
              <Box>
                <Typography variant="h4" component="h1" fontWeight="700">
                  Create New Note
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Express your thoughts and ideas
                </Typography>
              </Box>
            </Stack>
            
            <Stack direction="row" alignItems="center" spacing={2}>
              <Button
                variant="outlined"
                startIcon={<PinIcon />}
                onClick={() => setIsPinned(!isPinned)}
                color={isPinned ? 'warning' : 'inherit'}
                sx={{ borderRadius: 2 }}
              >
                {isPinned ? 'Pinned' : 'Pin Note'}
              </Button>
              <Button
                variant="contained"
                size="large"
                startIcon={<SaveIcon />}
                onClick={handleSubmit}
                disabled={isLoading}
                sx={{ borderRadius: 2 }}
              >
                {isLoading ? 'Saving...' : 'Save Note'}
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {error && <ErrorMessage error={error} />}

        {isLoading && <LoadingSpinner message="Creating note..." />}

        {/* Form */}
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'grey.100', borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <form onSubmit={handleSubmit} noValidate>
              <Grid container spacing={3}>
                {/* Title */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Title"
                    name="title"
                    value={values.title}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.title && Boolean(errors.title)}
                    helperText={touched.title && errors.title}
                    placeholder="Enter a descriptive title for your note..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                {/* Content */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={8}
                    maxRows={20}
                    label="Content"
                    name="content"
                    value={values.content}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.content && Boolean(errors.content)}
                    helperText={touched.content && errors.content}
                    placeholder="Start writing your note content here..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                {/* Folder Selection */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Folder (Optional)</InputLabel>
                    <Select
                      name="folder"
                      value={values.folder}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.folder && Boolean(errors.folder)}
                      label="Folder (Optional)"
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="">
                        <em>No Folder</em>
                      </MenuItem>
                      {folders.map((folder) => (
                        <MenuItem key={folder._id} value={folder._id}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <FolderIcon sx={{ color: folder.color, fontSize: 18 }} />
                            {folder.name}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Color Selection */}
                <Grid item xs={12} md={6}>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom sx={{ mb: 2 }}>
                      Note Color
                    </Typography>
                    <Box display="flex" gap={1} flexWrap="wrap">
                      {NOTE_COLORS.map((color) => (
                        <IconButton
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: color,
                            border: selectedColor === color ? '3px solid' : '2px solid',
                            borderColor: selectedColor === color ? 'primary.main' : 'grey.300',
                            '&:hover': {
                              transform: 'scale(1.1)',
                            },
                          }}
                        >
                          {selectedColor === color && (
                            <ColorIcon sx={{ color: 'white', fontSize: 18 }} />
                          )}
                        </IconButton>
                      ))}
                    </Box>
                  </Box>
                </Grid>

                {/* Tags */}
                <Grid item xs={12}>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Tags
                    </Typography>
                    <Box display="flex" gap={1} alignItems="center" mb={2}>
                      <TextField
                        size="small"
                        label="Add tag"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={handleTagInputKeyPress}
                        placeholder="Enter tag and press Enter"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                          },
                        }}
                      />
                      <Button
                        variant="outlined"
                        onClick={handleAddTag}
                        disabled={!tagInput.trim() || values.tags.length >= 10}
                        sx={{ borderRadius: 2 }}
                      >
                        <AddIcon />
                      </Button>
                    </Box>
                    {values.tags.length > 0 && (
                      <Box display="flex" gap={1} flexWrap="wrap">
                        {values.tags.map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            onDelete={() => handleRemoveTag(tag)}
                            size="small"
                            variant="outlined"
                            sx={{ borderRadius: 2 }}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>

        {/* Preview Card for existing tags */}
        {values.tags.length > 0 && (
          <Card elevation={0} sx={{ mt: 3, border: '1px solid', borderColor: 'grey.100', borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tags Preview
              </Typography>
              <Box display="flex" gap={1} flexWrap="wrap">
                {values.tags.map((tag) => (
                  <Chip key={tag} label={tag} size="small" variant="outlined" />
                ))}
              </Box>
            </CardContent>
          </Card>
        )}
      </Container>
    </Layout>
  );
};

export default CreateNote;