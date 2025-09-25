import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Paper,
  Stack,
  Container,
  alpha,
  useTheme,
} from '@mui/material';
import { 
  Note as NotesIcon, 
  Login as LoginIcon,
  PersonAdd as RegisterIcon 
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore.js';
import { useForm } from '../../hooks/useForm.js';
import { isValidEmail } from '../../utils/helpers.js';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';

const LoginForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { login, error, isLoading } = useAuthStore();
  const [showRegister, setShowRegister] = useState(false);

  const loginValidation = (values) => {
    const errors = {};
    if (!values.email) errors.email = 'Email is required';
    else if (!isValidEmail(values.email)) errors.email = 'Invalid email format';
    if (!values.password) errors.password = 'Password is required';
    if (Object.keys(errors).length > 0) throw { errors };
  };

  const registerValidation = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'Name is required';
    else if (values.name.length < 2) errors.name = 'Name must be at least 2 characters';
    if (!values.email) errors.email = 'Email is required';
    else if (!isValidEmail(values.email)) errors.email = 'Invalid email format';
    if (!values.password) errors.password = 'Password is required';
    else if (values.password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (!values.role) errors.role = 'Role is required';
    
    // Only validate parentEmail for child accounts
    if (values.role === 'child') {
      if (!values.parentEmail) {
        errors.parentEmail = 'Parent email is required for child accounts';
      } else if (!isValidEmail(values.parentEmail)) {
        errors.parentEmail = 'Invalid parent email format';
      }
    }
    
    if (Object.keys(errors).length > 0) throw { errors };
  };

  const loginForm = useForm(
    { email: '', password: '' },
    loginValidation
  );

  const registerForm = useForm(
    { name: '', email: '', password: '', role: '', parentEmail: '' },
    registerValidation
  );

  // Handle role change to clear parentEmail when switching to parent
  const handleRoleChange = (event) => {
    const newRole = event.target.value;
    registerForm.handleChange(event);
    
    // Clear parentEmail when switching to parent role
    if (newRole === 'parent') {
      registerForm.setFieldValue('parentEmail', '');
    }
  };

  const handleLogin = async () => {
    try {
      await loginForm.handleSubmit(async (values) => {
        await login(values);
        const from = location.state?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      });
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleRegister = async () => {
    try {
      await registerForm.handleSubmit(async (values) => {
        const { register } = useAuthStore.getState();
        
        // Prepare registration data - exclude parentEmail for parent accounts
        const registrationData = { ...values };
        if (values.role === 'parent') {
          delete registrationData.parentEmail;
        }
        
        await register(registrationData);
        navigate('/dashboard', { replace: true });
      });
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message={showRegister ? 'Creating account...' : 'Signing in...'} />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Container maxWidth="sm">
        <Stack spacing={4} alignItems="center">
          {/* Logo and Header */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              backgroundColor: 'white',
              border: '1px solid',
              borderColor: 'grey.100',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '16px',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2,
              }}
            >
              <NotesIcon sx={{ color: 'white', fontSize: '2rem' }} />
            </Box>
            <Typography 
              variant="h4" 
              component="h1" 
              fontWeight="700"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
              }}
            >
              Notes App
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Organize your thoughts, achieve your goals
            </Typography>
          </Paper>

          {/* Main Form Card */}
          <Card 
            elevation={0}
            sx={{ 
              width: '100%',
              maxWidth: 480,
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'grey.100',
              overflow: 'visible',
            }}
          >
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              {error && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 3,
                    borderRadius: 2,
                    '& .MuiAlert-icon': {
                      fontSize: '1.25rem',
                    },
                  }}
                >
                  {error}
                </Alert>
              )}

              {!showRegister ? (
                <>
                  {/* Login Form Header */}
                  <Box display="flex" alignItems="center" justifyContent="center" mb={4}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        mr: 2,
                      }}
                    >
                      <LoginIcon sx={{ color: 'primary.main', fontSize: '1.5rem' }} />
                    </Box>
                    <Typography variant="h4" component="h2" fontWeight="600">
                      Welcome Back
                    </Typography>
                  </Box>

                  <Stack spacing={3}>
                    <TextField
                      fullWidth
                      name="email"
                      label="Email Address"
                      type="email"
                      value={loginForm.values.email}
                      onChange={loginForm.handleChange}
                      onBlur={loginForm.handleBlur}
                      error={loginForm.touched.email && Boolean(loginForm.errors.email)}
                      helperText={loginForm.touched.email && loginForm.errors.email}
                      required
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      name="password"
                      label="Password"
                      type="password"
                      value={loginForm.values.password}
                      onChange={loginForm.handleChange}
                      onBlur={loginForm.handleBlur}
                      error={loginForm.touched.password && Boolean(loginForm.errors.password)}
                      helperText={loginForm.touched.password && loginForm.errors.password}
                      required
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />

                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      onClick={handleLogin}
                      disabled={loginForm.isSubmitting}
                      sx={{ 
                        py: 1.5,
                        borderRadius: 2,
                        fontSize: '1rem',
                        fontWeight: 600,
                      }}
                    >
                      {loginForm.isSubmitting ? 'Signing In...' : 'Sign In'}
                    </Button>

                    <Divider sx={{ my: 3 }}>
                      <Typography variant="body2" color="text.secondary">
                        New to Notes App?
                      </Typography>
                    </Divider>

                    <Button
                      fullWidth
                      variant="outlined"
                      size="large"
                      onClick={() => setShowRegister(true)}
                      startIcon={<RegisterIcon />}
                      sx={{ 
                        py: 1.5,
                        borderRadius: 2,
                        fontSize: '1rem',
                        fontWeight: 600,
                      }}
                    >
                      Create New Account
                    </Button>
                  </Stack>
                </>
              ) : (
                <>
                  {/* Register Form Header */}
                  <Box display="flex" alignItems="center" justifyContent="center" mb={4}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                        mr: 2,
                      }}
                    >
                      <RegisterIcon sx={{ color: 'secondary.main', fontSize: '1.5rem' }} />
                    </Box>
                    <Typography variant="h4" component="h2" fontWeight="600">
                      Join Notes App
                    </Typography>
                  </Box>

                  <Stack spacing={3}>
                    <TextField
                      fullWidth
                      name="name"
                      label="Full Name"
                      value={registerForm.values.name}
                      onChange={registerForm.handleChange}
                      onBlur={registerForm.handleBlur}
                      error={registerForm.touched.name && Boolean(registerForm.errors.name)}
                      helperText={registerForm.touched.name && registerForm.errors.name}
                      required
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      name="email"
                      label="Email Address"
                      type="email"
                      value={registerForm.values.email}
                      onChange={registerForm.handleChange}
                      onBlur={registerForm.handleBlur}
                      error={registerForm.touched.email && Boolean(registerForm.errors.email)}
                      helperText={registerForm.touched.email && registerForm.errors.email}
                      required
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      name="password"
                      label="Password"
                      type="password"
                      value={registerForm.values.password}
                      onChange={registerForm.handleChange}
                      onBlur={registerForm.handleBlur}
                      error={registerForm.touched.password && Boolean(registerForm.errors.password)}
                      helperText={registerForm.touched.password && registerForm.errors.password}
                      required
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />

                    <FormControl fullWidth required>
                      <InputLabel>Account Type</InputLabel>
                      <Select
                        name="role"
                        value={registerForm.values.role}
                        onChange={handleRoleChange}
                        onBlur={registerForm.handleBlur}
                        error={registerForm.touched.role && Boolean(registerForm.errors.role)}
                        label="Account Type"
                        sx={{
                          borderRadius: 2,
                        }}
                      >
                        <MenuItem value="child">Student Account</MenuItem>
                        <MenuItem value="parent">Parent Account</MenuItem>
                      </Select>
                      {registerForm.touched.role && registerForm.errors.role && (
                        <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                          {registerForm.errors.role}
                        </Typography>
                      )}
                    </FormControl>

                    {registerForm.values.role === 'child' && (
                      <TextField
                        fullWidth
                        name="parentEmail"
                        label="Parent's Email Address"
                        type="email"
                        value={registerForm.values.parentEmail}
                        onChange={registerForm.handleChange}
                        onBlur={registerForm.handleBlur}
                        error={registerForm.touched.parentEmail && Boolean(registerForm.errors.parentEmail)}
                        helperText={registerForm.touched.parentEmail && registerForm.errors.parentEmail}
                        required
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                          },
                        }}
                      />
                    )}

                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      onClick={handleRegister}
                      disabled={registerForm.isSubmitting}
                      sx={{ 
                        py: 1.5,
                        borderRadius: 2,
                        fontSize: '1rem',
                        fontWeight: 600,
                      }}
                    >
                      {registerForm.isSubmitting ? 'Creating Account...' : 'Create Account'}
                    </Button>

                    <Button
                      fullWidth
                      variant="text"
                      size="large"
                      onClick={() => {
                        setShowRegister(false);
                        registerForm.reset();
                      }}
                      sx={{ 
                        py: 1.5,
                        borderRadius: 2,
                        fontSize: '1rem',
                        fontWeight: 600,
                      }}
                    >
                      Already have an account? Sign In
                    </Button>
                  </Stack>
                </>
              )}
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
};

export default LoginForm;