import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Grid,
  Tabs,
  Tab,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
  Card,
  CardContent,
  CardActions,
  Tooltip,
  Alert
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon,
  Archive as ArchiveIcon,
  Refresh as RefreshIcon,
  Image as ImageIcon,
  Analytics as AnalyticsIcon,
  List as ListIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import ReportAnalytics from './ReportAnalytics';

// TabPanel component for switching between views
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`report-tabpanel-${index}`}
      aria-labelledby={`report-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function ReportManagement() {
  const { currentUser, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [selectedTab, setSelectedTab] = useState('new');
  const [selectedReport, setSelectedReport] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [view, setView] = useState(0); // 0 for list view, 1 for analytics

  // Fetch reports based on status
  const fetchReports = async () => {
    if (!isAdmin) return;
    
    setLoading(true);
    try {
      const reportsRef = collection(db, 'reports');
      let q = query(reportsRef, orderBy('createdAt', 'desc'));
      
      if (selectedTab !== 'all') {
        q = query(reportsRef, 
          where('status', '==', selectedTab),
          orderBy('createdAt', 'desc')
        );
      }

      const querySnapshot = await getDocs(q);
      const fetchedReports = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date()
      }));

      setReports(fetchedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedTab, isAdmin]);

  const handleUpdateStatus = async (reportId, newStatus) => {
    try {
      const reportRef = doc(db, 'reports', reportId);
      const updateData = {
        status: newStatus,
        updatedAt: new Date()
      };

      // Only include adminNote if it's not empty
      if (adminNote?.trim()) {
        updateData.adminNote = adminNote.trim();
      }

      await updateDoc(reportRef, updateData);
      
      setDialogOpen(false);
      setAdminNote('');
      fetchReports();
    } catch (error) {
      console.error('Error updating report status:', error);
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (window.confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'reports', reportId));
        fetchReports();
      } catch (error) {
        console.error('Error deleting report:', error);
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'error',
      'in-progress': 'warning',
      resolved: 'success',
      closed: 'default'
    };
    return colors[status] || 'default';
  };

  const filteredReports = reports.filter(report => {
    const matchesCategory = filterCategory === 'all' || report.category === filterCategory;
    const matchesType = filterType === 'all' || report.type === filterType;
    return matchesCategory && matchesType;
  });

  if (!isAdmin) {
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Alert severity="error">
          You must be an admin to access this page.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Report Management
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              startIcon={view === 0 ? <AnalyticsIcon /> : <ListIcon />}
              variant="outlined"
              onClick={() => setView(view === 0 ? 1 : 0)}
            >
              {view === 0 ? 'View Analytics' : 'View List'}
            </Button>
            <Button
              startIcon={<RefreshIcon />}
              onClick={fetchReports}
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        <TabPanel value={view} index={0}>
          <Paper sx={{ mb: 3 }}>
            <Tabs
              value={selectedTab}
              onChange={(e, newValue) => setSelectedTab(newValue)}
              sx={{ borderBottom: 1, borderColor: 'divider' }}
            >
              <Tab label="All Reports" value="all" />
              <Tab label="New" value="new" />
              <Tab label="In Progress" value="in-progress" />
              <Tab label="Resolved" value="resolved" />
              <Tab label="Closed" value="closed" />
            </Tabs>
          </Paper>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Category Filter</InputLabel>
                <Select
                  value={filterCategory}
                  label="Category Filter"
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  <MenuItem value="ui">User Interface</MenuItem>
                  <MenuItem value="functionality">Functionality</MenuItem>
                  <MenuItem value="content">Content</MenuItem>
                  <MenuItem value="performance">Performance</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Type Filter</InputLabel>
                <Select
                  value={filterType}
                  label="Type Filter"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="bug">Bug Report</MenuItem>
                  <MenuItem value="complaint">Complaint</MenuItem>
                  <MenuItem value="suggestion">Suggestion</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              {filteredReports.map((report) => (
                <Grid item xs={12} key={report.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {report.title}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                            <Chip
                              label={report.type}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                            <Chip
                              label={report.category}
                              size="small"
                              color="secondary"
                              variant="outlined"
                            />
                            <Chip
                              label={report.priority}
                              size="small"
                              color={report.priority === 'high' ? 'error' : 'default'}
                              variant="outlined"
                            />
                            <Chip
                              label={report.status}
                              size="small"
                              color={getStatusColor(report.status)}
                            />
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          {report.screenshots?.length > 0 && (
                            <Tooltip title={`${report.screenshots.length} screenshot(s) attached`}>
                              <IconButton size="small">
                                <ImageIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </Box>

                      <Typography variant="body1" paragraph>
                        {report.description}
                      </Typography>

                      {report.adminNote && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                          <Typography variant="subtitle2">Admin Note:</Typography>
                          {report.adminNote}
                        </Alert>
                      )}

                      <Box sx={{ mt: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          Submitted by: {report.submittedBy?.email || report.contactEmail} | 
                          Created: {report.createdAt.toLocaleString()} | 
                          Last Updated: {report.updatedAt.toLocaleString()}
                        </Typography>
                      </Box>
                    </CardContent>

                    <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                      <Button
                        size="small"
                        startIcon={<ArchiveIcon />}
                        onClick={() => {
                          setSelectedReport(report);
                          setDialogOpen(true);
                        }}
                      >
                        Update Status
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => handleDeleteReport(report.id)}
                      >
                        Delete
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}

              {filteredReports.length === 0 && (
                <Grid item xs={12}>
                  <Paper sx={{ p: 3, textAlign: 'center' }}>
                    <Typography color="text.secondary">
                      No reports found for the selected filters.
                    </Typography>
                  </Paper>
                </Grid>
              )}
            </Grid>
          )}
        </TabPanel>

        <TabPanel value={view} index={1}>
          <ReportAnalytics reports={reports} />
        </TabPanel>

        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Update Report Status</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>New Status</InputLabel>
                <Select
                  value={selectedReport?.status || 'new'}
                  label="New Status"
                  onChange={(e) => setSelectedReport(prev => ({ ...prev, status: e.target.value }))}
                >
                  <MenuItem value="new">New</MenuItem>
                  <MenuItem value="in-progress">In Progress</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="closed">Closed</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Admin Note"
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Add any notes or resolution details..."
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={() => handleUpdateStatus(selectedReport.id, selectedReport.status)}
              color="primary"
              variant="contained"
            >
              Update
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
} 