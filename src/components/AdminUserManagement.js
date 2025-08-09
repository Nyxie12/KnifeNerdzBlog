import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  IconButton,
  TextField,
  InputAdornment,
  Alert,
  CircularProgress,
  Tooltip,
  Button
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  AdminPanelSettings as AdminIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { db } from '../firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

export default function AdminUserManagement() {
  const { currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const usersRef = collection(db, 'users');
      const querySnapshot = await getDocs(usersRef);
      const usersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAdminToggle = async (userId, currentAdminStatus, userEmail) => {
    if (!currentUser || !isAdmin) return;

    // Prevent self-demotion
    if (userId === currentUser.uid && currentAdminStatus) {
      setError("You cannot remove your own admin status.");
      return;
    }

    setError('');
    setSuccess('');
    
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        // Create user document if it doesn't exist
        await setDoc(userRef, {
          email: userEmail,
          isAdmin: !currentAdminStatus,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } else {
        // Update existing user document
        await updateDoc(userRef, {
          isAdmin: !currentAdminStatus,
          updatedAt: new Date()
        });
      }

      setSuccess(`Successfully ${!currentAdminStatus ? 'promoted' : 'demoted'} user ${userEmail}`);
      fetchUsers(); // Refresh the user list
    } catch (error) {
      console.error('Error updating admin status:', error);
      setError('Failed to update admin status. Please try again.');
    }
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAdmin) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        You must be an admin to access this page.
      </Alert>
    );
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2">
          User Management
        </Typography>
        <Button
          startIcon={<RefreshIcon />}
          onClick={fetchUsers}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <TextField
        fullWidth
        variant="outlined"
        placeholder="Search users by email..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Email</TableCell>
              <TableCell>User ID</TableCell>
              <TableCell align="center">Admin Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="textSecondary">
                      {user.id}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" disabled>
                      {user.isAdmin ? <AdminIcon color="primary" /> : <PersonIcon />}
                    </IconButton>
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title={user.isAdmin ? "Remove admin rights" : "Grant admin rights"}>
                      <Switch
                        checked={user.isAdmin || false}
                        onChange={() => handleAdminToggle(user.id, user.isAdmin, user.email)}
                        disabled={loading || (user.id === currentUser?.uid && user.isAdmin)}
                      />
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
} 