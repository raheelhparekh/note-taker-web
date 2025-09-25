import { useState } from 'react';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Note as NotesIcon,
  Folder as FoldersIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon,
  PersonAdd as ChildIcon,
  Add as AddIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import { getInitials } from '../utils/helpers.js';

const drawerWidth = 280;

const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const { user, logout, isParent, isChild, getChildren } = useAuthStore();
  const userChildren = getChildren();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleProfileMenuClose();
    await logout();
    navigate('/login');
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const isActiveRoute = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const menuItems = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
      show: true,
    },
    {
      text: 'My Notes',
      icon: <NotesIcon />,
      path: '/notes',
      show: true,
    },
    {
      text: 'Folders',
      icon: <FoldersIcon />,
      path: '/folders',
      show: true,
    },
  ];

  // Add child-specific menu items
  if (isChild()) {
    menuItems.push({
      text: 'New Note',
      icon: <AddIcon />,
      path: '/notes/new',
      show: true,
    });
  }

  // Add parent-specific menu items
  if (isParent() && userChildren.length > 0) {
    menuItems.push({
      text: 'Children',
      icon: <ChildIcon />,
      path: null,
      show: true,
      children: userChildren.map(child => ({
        text: child.name,
        icon: <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
          {getInitials(child.name)}
        </Avatar>,
        path: `/child/${child._id}/dashboard`,
        show: true,
      }))
    });
  }

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 3 }}>
        <Box display="flex" alignItems="center" width="100%" gap={1}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <NotesIcon sx={{ color: 'white', fontSize: '1.2rem' }} />
          </Box>
          <Box>
            <Typography variant="h6" noWrap component="div" fontWeight="700" sx={{ fontSize: '1.1rem' }}>
              Notes App
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
              {user?.role === 'parent' ? 'Parent Dashboard' : 'Student Portal'}
            </Typography>
          </Box>
        </Box>
      </Toolbar>
      
      <Box sx={{ flex: 1, overflow: 'auto', py: 2 }}>
        <List sx={{ px: 2 }}>
          {menuItems.map((item) => (
            <Box key={item.text} sx={{ mb: 1 }}>
              <ListItem disablePadding>
                <ListItemButton
                  selected={item.path && isActiveRoute(item.path)}
                  onClick={() => item.path && handleNavigation(item.path)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      backgroundColor: 'grey.100',
                      transform: 'translateX(4px)',
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'primary.50',
                      color: 'primary.main',
                      borderLeft: '3px solid',
                      borderLeftColor: 'primary.main',
                      '&:hover': {
                        backgroundColor: 'primary.100',
                      },
                    },
                  }}
                >
                  <ListItemIcon 
                    sx={{ 
                      color: item.path && isActiveRoute(item.path) ? 'primary.main' : 'text.secondary',
                      minWidth: 40,
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text}
                    sx={{ 
                      '& .MuiListItemText-primary': {
                        fontSize: '0.925rem',
                        fontWeight: item.path && isActiveRoute(item.path) ? 600 : 500,
                        color: item.path && isActiveRoute(item.path) ? 'primary.main' : 'text.primary',
                      }
                    }}
                  />
                </ListItemButton>
              </ListItem>
              
              {/* Render children items */}
              {item.children && (
                <List component="div" disablePadding sx={{ ml: 2 }}>
                  {item.children.map((childItem) => (
                    <ListItem key={childItem.text} disablePadding>
                      <ListItemButton
                        selected={childItem.path && isActiveRoute(childItem.path)}
                        onClick={() => childItem.path && handleNavigation(childItem.path)}
                        sx={{ 
                          borderRadius: 1.5,
                          mb: 0.25,
                          py: 1,
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: 'grey.50',
                            transform: 'translateX(4px)',
                          },
                          '&.Mui-selected': {
                            backgroundColor: 'secondary.50',
                            color: 'secondary.main',
                            '&:hover': {
                              backgroundColor: 'secondary.100',
                            },
                          },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          {childItem.icon}
                        </ListItemIcon>
                        <ListItemText 
                          primary={childItem.text}
                          sx={{ 
                            '& .MuiListItemText-primary': {
                              fontSize: '0.8rem',
                              fontWeight: childItem.path && isActiveRoute(childItem.path) ? 600 : 500,
                              color: childItem.path && isActiveRoute(childItem.path) ? 'secondary.main' : 'text.secondary',
                            }
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          ))}
        </List>
      </Box>
      
      {/* User info at bottom */}
      <Box 
        sx={{ 
          p: 2, 
          borderTop: '1px solid', 
          borderColor: 'divider',
          backgroundColor: 'grey.25',
        }}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar 
            sx={{ 
              width: 36, 
              height: 36, 
              bgcolor: 'primary.main',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            {getInitials(user?.name)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {user?.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {user?.email}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          color: 'text.primary',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ px: 3 }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ 
              mr: 2, 
              display: { md: 'none' },
              p: 1,
              borderRadius: 2,
              '&:hover': {
                backgroundColor: 'grey.100',
              },
            }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ flexGrow: 1 }} />
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right' }}>
              <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.2 }}>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                {user?.role} account
              </Typography>
            </Box>
            
            <IconButton
              onClick={handleProfileMenuOpen}
              size="small"
              aria-label="account of current user"
              aria-controls="profile-menu"
              aria-haspopup="true"
              sx={{
                p: 0.5,
                '&:hover': {
                  transform: 'scale(1.05)',
                },
              }}
            >
              <Avatar 
                sx={{ 
                  width: 40, 
                  height: 40, 
                  bgcolor: 'primary.main',
                  border: '2px solid',
                  borderColor: 'primary.100',
                  fontSize: '1rem',
                  fontWeight: 600,
                }}
              >
                {getInitials(user?.name)}
              </Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Profile Menu */}
      <Menu
        id="profile-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        onClick={handleProfileMenuClose}
        PaperProps={{
          elevation: 0,
          sx: {
            minWidth: 240,
            mt: 1.5,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            '&::before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderBottomColor: 'transparent',
              borderRightColor: 'transparent',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar 
              sx={{ 
                width: 48, 
                height: 48, 
                bgcolor: 'primary.main',
                fontSize: '1.2rem',
                fontWeight: 600,
              }}
            >
              {getInitials(user?.name)}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                {user?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user?.email}
              </Typography>
              <Typography variant="caption" color="primary.main" sx={{ 
                backgroundColor: 'primary.50', 
                px: 1, 
                py: 0.25, 
                borderRadius: 1,
                fontSize: '0.7rem',
                fontWeight: 600,
                textTransform: 'uppercase',
              }}>
                {user?.role}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <MenuItem 
          onClick={() => navigate('/profile')}
          sx={{
            py: 1.5,
            px: 3,
            '&:hover': {
              backgroundColor: 'grey.50',
            },
          }}
        >
          <ListItemIcon>
            <ProfileIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          </ListItemIcon>
          <Typography variant="body2" fontWeight={500}>
            Profile Settings
          </Typography>
        </MenuItem>
        
        <Divider sx={{ my: 1 }} />
        
        <MenuItem 
          onClick={handleLogout}
          sx={{
            py: 1.5,
            px: 3,
            color: 'error.main',
            '&:hover': {
              backgroundColor: 'error.50',
            },
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" sx={{ color: 'error.main' }} />
          </ListItemIcon>
          <Typography variant="body2" fontWeight={500}>
            Sign Out
          </Typography>
        </MenuItem>
      </Menu>

      {/* Drawer */}
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3, md: 4 },
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          backgroundColor: 'background.default',
          position: 'relative',
        }}
      >
        <Toolbar />
        <Box sx={{ mt: 2 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;