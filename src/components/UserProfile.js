import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Avatar,
  Button,
  TextField,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Snackbar,
  Grid
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Logout as LogoutIcon,
  Lock as LockIcon,
  Delete as DeleteIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { updateProfile, updatePassword, updateEmail, deleteUser, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';

export default function UserProfile() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'info' });
  const [showMessage, setShowMessage] = useState(false);

  const [profileData, setProfileData] = useState({
    displayName: currentUser?.displayName || '',
    email: currentUser?.email || '',
    newPassword: '',
    confirmPassword: '',
    currentPassword: ''
  });

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setProfileData({
      ...profileData,
      displayName: currentUser?.displayName || '',
      email: currentUser?.email || ''
    });
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      if (profileData.displayName !== currentUser.displayName) {
        await updateProfile(currentUser, {
          displayName: profileData.displayName
        });
      }

      if (profileData.email !== currentUser.email) {
        await updateEmail(currentUser, profileData.email);
      }

      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setShowMessage(true);
      setIsEditing(false);
    } catch (error) {
      setMessage({ text: error.message, type: 'error' });
      setShowMessage(true);
    }
  };

  const handlePasswordChange = async () => {
    if (profileData.newPassword !== profileData.confirmPassword) {
      setMessage({ text: 'New passwords do not match!', type: 'error' });
      setShowMessage(true);
      return;
    }

    try {
      // First reauthenticate with current password
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        profileData.currentPassword
      );
      await reauthenticateWithCredential(currentUser, credential);

      // Then update to new password
      await updatePassword(currentUser, profileData.newPassword);
      setMessage({ text: 'Password updated successfully!', type: 'success' });
      setShowMessage(true);
      setShowPasswordDialog(false);
      setProfileData({ ...profileData, currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      let errorMessage = 'Failed to update password.';
      if (error.code === 'auth/wrong-password') {
        errorMessage = 'Current password is incorrect.';
      }
      setMessage({ text: errorMessage, type: 'error' });
      setShowMessage(true);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUser(currentUser);
      navigate('/');
    } catch (error) {
      setMessage({ text: error.message, type: 'error' });
      setShowMessage(true);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      setMessage({ text: 'Failed to log out', type: 'error' });
      setShowMessage(true);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Avatar
            src={currentUser?.photoURL}
            sx={{
              width: 100,
              height: 100,
              mr: 3,
              fontSize: '3rem',
              bgcolor: 'primary.main'
            }}
          >
            {currentUser?.displayName?.[0]?.toUpperCase() || currentUser?.email?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" gutterBottom>
              {isEditing ? (
                <TextField
                  fullWidth
                  label="Display Name"
                  value={profileData.displayName}
                  onChange={(e) => setProfileData({ ...profileData, displayName: e.target.value })}
                />
              ) : (
                currentUser?.displayName || 'No display name set'
              )}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Member since {new Date(currentUser?.metadata?.creationTime).toLocaleDateString()}
            </Typography>
          </Box>
          {!isEditing ? (
            <Button startIcon={<EditIcon />} onClick={handleEdit}>
              Edit Profile
            </Button>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button startIcon={<SaveIcon />} onClick={handleSave} color="primary">
                Save
              </Button>
              <Button startIcon={<CancelIcon />} onClick={handleCancel} color="inherit">
                Cancel
              </Button>
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 3 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Account Information
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Email"
                  secondary={
                    isEditing ? (
                      <TextField
                        fullWidth
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      />
                    ) : (
                      currentUser?.email
                    )
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton edge="end" disabled={!currentUser?.emailVerified}>
                    <EmailIcon color={currentUser?.emailVerified ? "success" : "disabled"} />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Security
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Password"
                  secondary="Change your account password"
                />
                <ListItemSecondaryAction>
                  <Button
                    startIcon={<LockIcon />}
                    onClick={() => setShowPasswordDialog(true)}
                  >
                    Change
                  </Button>
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => setShowDeleteDialog(true)}
          >
            Delete Account
          </Button>
          <Button
            variant="outlined"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        </Box>
      </Paper>

      {/* Password Change Dialog */}
      <Dialog open={showPasswordDialog} onClose={() => setShowPasswordDialog(false)}>
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Current Password"
              type="password"
              fullWidth
              value={profileData.currentPassword}
              onChange={(e) => setProfileData({ ...profileData, currentPassword: e.target.value })}
              required
            />
            <TextField
              label="New Password"
              type="password"
              fullWidth
              value={profileData.newPassword}
              onChange={(e) => setProfileData({ ...profileData, newPassword: e.target.value })}
              required
            />
            <TextField
              label="Confirm New Password"
              type="password"
              fullWidth
              value={profileData.confirmPassword}
              onChange={(e) => setProfileData({ ...profileData, confirmPassword: e.target.value })}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setShowPasswordDialog(false);
            setProfileData({ ...profileData, currentPassword: '', newPassword: '', confirmPassword: '' });
          }}>
            Cancel
          </Button>
          <Button 
            onClick={handlePasswordChange} 
            variant="contained"
            disabled={!profileData.currentPassword || !profileData.newPassword || !profileData.confirmPassword}
          >
            Update Password
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <DialogTitle>Delete Account</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete your account? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteAccount} color="error" variant="contained">
            Delete Account
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for messages */}
      <Snackbar
        open={showMessage}
        autoHideDuration={6000}
        onClose={() => setShowMessage(false)}
      >
        <Alert onClose={() => setShowMessage(false)} severity={message.type}>
          {message.text}
        </Alert>
      </Snackbar>
    </Container>
  );
} 