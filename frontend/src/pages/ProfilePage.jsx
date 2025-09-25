import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  Avatar,
  Card,
  CardContent,
  Grid,
  Divider,
  Chip,
  Alert,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  AccountCircle as AccountCircleIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore.js';
import { useNotesStore } from '../store/notesStore.js';
import { useFoldersStore } from '../store/foldersStore.js';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import { formatDate, getInitials } from '../utils/helpers.js';
import { useForm } from '../hooks/useForm.js';

const ProfilePage = () => {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { 
    user, 
    isParent, 
    getChildren, 
    updateProfile, 
    isLoading: authLoading, 
    error: authError 
  } = useAuthStore();
  
  const { notes, fetchNotes } = useNotesStore();
  const { folders, fetchFolders } = useFoldersStore();

  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState('');

  const userChildren = getChildren();
  const isViewingChild = childId && isParent();
  const profileUser = isViewingChild ? userChildren.find(c => c._id === childId) : user;

  // Redirect if viewing child profile and user is not parent
  useEffect(() => {
    if (childId && !isParent()) {
      navigate('/profile');
    }
  }, [childId, isParent, navigate]);

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldValue,
    validate,
    reset,
  } = useForm({
    initialValues: {
      name: profileUser?.name || '',
      email: profileUser?.email || '',
    },
    validate: (vals) => {
      const errs = {};
      
      if (!vals.name.trim()) {
        errs.name = 'Name is required';
      } else if (vals.name.length < 2) {
        errs.name = 'Name must be at least 2 characters';
      }

      if (!vals.email.trim()) {
        errs.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vals.email)) {
        errs.email = 'Invalid email format';
      }

      return errs;
    },
  });

  // Reset form when profile user changes
  useEffect(() => {
    if (profileUser) {
      setFieldValue('name', profileUser.name);
      setFieldValue('email', profileUser.email);
    }
  }, [profileUser, setFieldValue]);

  // Fetch data for stats
  useEffect(() => {
    if (profileUser) {
      fetchNotes(isViewingChild ? childId : null);
      fetchFolders(isViewingChild ? childId : null);
    }
  }, [profileUser, childId, fetchNotes, fetchFolders, isViewingChild]);

  const handleEditClick = () => {
    setIsEditing(true);
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    reset();
    setSuccess('');
  };

  const handleSave = async () => {
    const isValid = validate();
    if (!isValid) {
      return;
    }

    try {
      await updateProfile({
        name: values.name,
        email: values.email,
      });
      
      setIsEditing(false);
      setSuccess('Profile updated successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (authLoading) {
    return (
      <Layout>
        <LoadingSpinner message="Loading profile..." />
      </Layout>
    );
  }

  if (!profileUser) {
    return (
      <Layout>
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Profile not found
          </Typography>
          <Button onClick={() => navigate('/')}>
            Go to Dashboard
          </Button>
        </Box>
      </Layout>
    );
  }

  const canEdit = !isViewingChild; // Only allow editing own profile

  return (
    <Layout>
      <Box>
        {/* Header */}
        <Box mb={4}>
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
            {isViewingChild ? `${profileUser.name}'s Profile` : 'My Profile'}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {isViewingChild 
              ? `View ${profileUser.name}'s account information and activity.`
              : 'Manage your account settings and view your activity.'
            }
          </Typography>
        </Box>

        {authError && <ErrorMessage error={authError} />}
        
        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={4}>
          {/* Profile Information */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                  <Typography variant="h6" component="h2">
                    Profile Information
                  </Typography>
                  {canEdit && !isEditing && (
                    <Button
                      variant="outlined"
                      startIcon={<EditIcon />}
                      onClick={handleEditClick}
                    >
                      Edit
                    </Button>
                  )}
                </Box>

                {/* Avatar */}
                <Box display="flex" justifyContent="center" mb={3}>
                  <Avatar 
                    sx={{ 
                      width: 120, 
                      height: 120, 
                      bgcolor: 'primary.main',
                      fontSize: '2rem'
                    }}
                  >
                    {getInitials(profileUser.name)}
                  </Avatar>
                </Box>

                {/* Form Fields */}
                <Box>
                  {/* Name */}
                  <Box mb={3}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      name="name"
                      value={isEditing ? values.name : profileUser.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={isEditing && touched.name && !!errors.name}
                      helperText={isEditing && touched.name && errors.name}
                      disabled={!isEditing}
                      InputProps={{
                        startAdornment: <PersonIcon sx={{ mr: 1, color: 'grey.500' }} />,
                      }}
                    />
                  </Box>

                  {/* Email */}
                  <Box mb={3}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      name="email"
                      type="email"
                      value={isEditing ? values.email : profileUser.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={isEditing && touched.email && !!errors.email}
                      helperText={isEditing && touched.email && errors.email}
                      disabled={!isEditing}
                      InputProps={{
                        startAdornment: <EmailIcon sx={{ mr: 1, color: 'grey.500' }} />,
                      }}
                    />
                  </Box>

                  {/* Role */}
                  <Box mb={3}>
                    <TextField
                      fullWidth
                      label="Account Type"
                      value={profileUser.role === 'parent' ? 'Parent Account' : 'Child Account'}
                      disabled
                      InputProps={{
                        startAdornment: <AccountCircleIcon sx={{ mr: 1, color: 'grey.500' }} />,
                      }}
                    />
                  </Box>

                  {/* Action Buttons */}
                  {isEditing && (
                    <Box display="flex" gap={2}>
                      <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                        disabled={authLoading}
                      >
                        Save Changes
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<CancelIcon />}
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </Button>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Account Statistics */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" component="h2" gutterBottom>
                  Account Statistics
                </Typography>

                <Box mb={3}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box textAlign="center" p={2} bgcolor="primary.50" borderRadius={1}>
                        <Typography variant="h3" color="primary.main" fontWeight="bold">
                          {notes.length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Notes
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box textAlign="center" p={2} bgcolor="secondary.50" borderRadius={1}>
                        <Typography variant="h3" color="secondary.main" fontWeight="bold">
                          {folders.length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Folders
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Account Details */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Account Details
                  </Typography>
                  
                  <Box mb={2}>
                    <Typography variant="body2" color="text.secondary">
                      Member Since
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(profileUser.createdAt)}
                    </Typography>
                  </Box>

                  <Box mb={2}>
                    <Typography variant="body2" color="text.secondary">
                      Last Updated
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(profileUser.updatedAt)}
                    </Typography>
                  </Box>

                  <Box mb={2}>
                    <Typography variant="body2" color="text.secondary">
                      Account Status
                    </Typography>
                    <Chip 
                      label="Active" 
                      color="success" 
                      size="small" 
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Parent-specific information */}
            {isParent() && !isViewingChild && (
              <Card sx={{ mt: 3 }}>
                <CardContent>
                  <Typography variant="h6" component="h2" gutterBottom>
                    Children Accounts
                  </Typography>
                  
                  {userChildren.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No children accounts registered yet.
                    </Typography>
                  ) : (
                    <Box>
                      {userChildren.map((child) => (
                        <Box 
                          key={child._id}
                          display="flex" 
                          alignItems="center" 
                          gap={2} 
                          p={2}
                          bgcolor="grey.50"
                          borderRadius={1}
                          mb={1}
                        >
                          <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                            {getInitials(child.name)}
                          </Avatar>
                          <Box flexGrow={1}>
                            <Typography variant="subtitle2">
                              {child.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {child.email}
                            </Typography>
                          </Box>
                          <Button
                            size="small"
                            onClick={() => navigate(`/child/${child._id}`)}
                          >
                            View
                          </Button>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </Box>
    </Layout>
  );
};

export default ProfilePage;