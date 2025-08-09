import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Box, Slide, useScrollTrigger, Chip, Avatar, IconButton, Menu, MenuItem } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuIcon from '@mui/icons-material/Menu';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

function HideOnScroll(props) {
  const { children } = props;
  const trigger = useScrollTrigger({
    threshold: 100,
  });

  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

function Navbar() {
  const { currentUser, isAdmin, logout } = useAuth();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const isHome = location.pathname === '/';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 20;
      setIsScrolled(scrolled);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      handleMobileMenuClose();
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
  };

  const renderMobileMenu = () => (
    <Menu
      id="mobile-menu"
      anchorEl={mobileMenuAnchor}
      open={Boolean(mobileMenuAnchor)}
      onClose={handleMobileMenuClose}
      PaperProps={{
        elevation: 3,
        sx: {
          mt: 2,
          minWidth: 200,
          maxWidth: '80%',
          borderRadius: 2,
          '& .MuiMenuItem-root': {
            px: 2,
            py: 1.5,
            typography: 'body1',
            borderRadius: 1,
            '&:hover': {
              bgcolor: 'action.hover'
            }
          }
        }
      }}  
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right'
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right'
      }}
      sx={{
        display: 'block',
        '& .MuiPaper-root': {
          boxShadow: 3
        }
      }}
    >
      {currentUser && (
        <MenuItem
          component={RouterLink}
          to="/profile"
          onClick={handleMobileMenuClose}
          selected={location.pathname === '/profile'}
        >
          <Avatar
            sx={{ width: 24, height: 24, mr: 1.5 }}
            alt={currentUser.displayName || currentUser.email}
            src={currentUser.photoURL}
          >
            {(currentUser.displayName || currentUser.email)[0].toUpperCase()}
          </Avatar>
          My Profile
        </MenuItem>
      )}
      <MenuItem 
        component={RouterLink} 
        to="/" 
        onClick={handleMobileMenuClose}
        selected={location.pathname === '/'}
      >
        Home
      </MenuItem>
      <MenuItem 
        component={RouterLink} 
        to="/reviews" 
        onClick={handleMobileMenuClose}
        selected={location.pathname === '/reviews'}
      >
        Reviews
      </MenuItem>
      <MenuItem 
        component={RouterLink} 
        to="/about" 
        onClick={handleMobileMenuClose}
        selected={location.pathname === '/about'}
      >
        About
      </MenuItem>
      {currentUser && isAdmin && (
        <>
          <MenuItem 
            component={RouterLink} 
            to="/admin/dashboard" 
            onClick={handleMobileMenuClose}
            selected={location.pathname === '/admin/dashboard'}
          >
            Dashboard
          </MenuItem>
          <MenuItem 
            component={RouterLink} 
            to="/admin/reports" 
            onClick={handleMobileMenuClose}
            selected={location.pathname === '/admin/reports'}
          >
            Reports
          </MenuItem>
          <MenuItem 
            component={RouterLink} 
            to="/admin/users" 
            onClick={handleMobileMenuClose}
            selected={location.pathname === '/admin/users'}
          >
            User Management
          </MenuItem>
        </>
      )}
      {!currentUser ? (
        <MenuItem 
          component={RouterLink} 
          to="/signin" 
          onClick={handleMobileMenuClose}
        >
          Sign In
        </MenuItem>
      ) : (
        <MenuItem 
          onClick={() => {
            handleLogout();
            handleMobileMenuClose();
          }}
          sx={{ color: 'error.main' }}
        >
          Sign Out
        </MenuItem>
      )}
    </Menu>
  );

  return (
    <HideOnScroll>
      <AppBar
        position="fixed"
        elevation={isScrolled ? 4 : 0}
        sx={{
          bgcolor: isScrolled || !isHome ? 'background.paper' : 'transparent',
          transition: 'all 0.3s ease-in-out',
          backdropFilter: isScrolled || !isHome ? 'blur(10px)' : 'none',
          borderBottom: 1,
          borderColor: isScrolled ? 'divider' : 'transparent',
          '& .MuiToolbar-root': {
            transition: 'all 0.3s ease-in-out',
            py: isScrolled ? 1 : 1.5,
            minHeight: { xs: '56px', sm: '64px' }
          },
          zIndex: (theme) => theme.zIndex.drawer + 1
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ px: { xs: 2, sm: 3 } }}>
            <Typography
              variant="h6"
              component={RouterLink}
              to="/"
              sx={{
                flexGrow: 1,
                textDecoration: 'none',
                color: 'text.primary',
                fontWeight: 700,
                letterSpacing: '-0.5px',
                fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' },
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: { xs: '130px', sm: '200px', md: 'none' }
              }}
            >
              Knife Reviews
            </Typography>

            {isMobile ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
                {currentUser && (
                  <Chip
                    size="small"
                    avatar={
                      <Avatar
                        alt={currentUser.displayName || currentUser.email}
                        src={currentUser.photoURL}
                        sx={{ width: 24, height: 24 }}
                      >
                        {(currentUser.displayName || currentUser.email)[0].toUpperCase()}
                      </Avatar>
                    }
                    label={currentUser.displayName || currentUser.email.split('@')[0]}
                    component={RouterLink}
                    to="/profile"
                    clickable
                    sx={{ 
                      maxWidth: 100,
                      '& .MuiChip-label': {
                        fontSize: '0.75rem'
                      },
                      '&:hover': {
                        bgcolor: 'rgba(0,0,0,0.04)'
                      }
                    }}
                  />
                )}
                <IconButton
                  edge="end"
                  color="inherit"
                  aria-label="menu"
                  onClick={handleMobileMenuOpen}
                  sx={{ 
                    color: 'text.primary',
                    '&:hover': {
                      bgcolor: 'rgba(0,0,0,0.04)'
                    }
                  }}
                >
                  <MenuIcon />
                </IconButton>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Button
                  component={RouterLink}
                  to="/"
                  sx={{
                    fontWeight: location.pathname === '/' ? 700 : 500,
                    color: 'text.primary'
                  }}
                >
                  Home
                </Button>
                <Button
                  component={RouterLink}
                  to="/reviews"
                  sx={{
                    fontWeight: location.pathname === '/reviews' ? 700 : 500,
                    color: 'text.primary'
                  }}
                >
                  Reviews
                </Button>
                <Button
                  component={RouterLink}
                  to="/about"
                  sx={{
                    fontWeight: location.pathname === '/about' ? 700 : 500,
                    color: 'text.primary'
                  }}
                >
                  About
                </Button>

                {currentUser && isAdmin && (
                  <>
                    <Button
                      component={RouterLink}
                      to="/admin/dashboard"
                      startIcon={<DashboardIcon />}
                      sx={{
                        fontWeight: location.pathname === '/admin/dashboard' ? 700 : 500,
                        color: 'text.primary'
                      }}
                    >
                      Dashboard
                    </Button>
                    <Button
                      component={RouterLink}
                      to="/admin/reports"
                      sx={{
                        fontWeight: location.pathname === '/admin/reports' ? 700 : 500,
                        color: 'text.primary'
                      }}
                    >
                      Reports
                    </Button>
                    <Button
                      component={RouterLink}
                      to="/admin/users"
                      sx={{
                        fontWeight: location.pathname === '/admin/users' ? 700 : 500,
                        color: 'text.primary'
                      }}
                    >
                      Users
                    </Button>
                  </>
                )}

                <Box sx={{ flexGrow: 1 }} />

                {currentUser ? (
                  <Chip
                    avatar={
                      <Avatar
                        alt={currentUser.displayName || currentUser.email}
                        src={currentUser.photoURL}
                      >
                        {(currentUser.displayName || currentUser.email)[0].toUpperCase()}
                      </Avatar>
                    }
                    label={`Hi, ${currentUser.displayName || currentUser.email.split('@')[0]}!`}
                    variant="outlined"
                    component={RouterLink}
                    to="/profile"
                    clickable
                    sx={{
                      borderColor: 'text.primary',
                      color: 'text.primary',
                      '& .MuiChip-avatar': {
                        bgcolor: 'primary.main',
                        color: 'white',
                      },
                      '&:hover': {
                        bgcolor: 'rgba(0,0,0,0.04)',
                      },
                    }}
                  />
                ) : (
                  <Button
                    component={RouterLink}
                    to="/signin"
                    startIcon={<LoginIcon />}
                    variant="contained"
                    sx={{
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      boxShadow: 2,
                      '&:hover': {
                        bgcolor: 'background.paper',
                        boxShadow: 4,
                      },
                    }}
                  >
                    Sign In
                  </Button>
                )}
              </Box>
            )}
          </Toolbar>
        </Container>

        {/* Mobile Menu */}
        {renderMobileMenu()}
      </AppBar>
    </HideOnScroll>
  );
}

export default Navbar; 