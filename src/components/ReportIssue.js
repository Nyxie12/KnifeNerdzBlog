import React, { useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Box,
  MenuItem,
  Snackbar,
  Alert,
  Grid,
  FormControl,
  InputLabel,
  Select,
  CircularProgress
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { db, storage } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import BugReportIcon from '@mui/icons-material/BugReport';

export default function ReportIssue() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' });
  const [showMessage, setShowMessage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [report, setReport] = useState({
    type: 'bug',
    title: '',
    description: '',
    category: 'ui',
    priority: 'medium',
    contactEmail: currentUser?.email || '',
    screenshots: []
  });

  const handleScreenshotUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    setLoading(true);
    try {
      const uploadPromises = files.map(async (file) => {
        if (!file.type.startsWith('image/')) {
          throw new Error(`${file.name} is not an image file`);
        }

        const timestamp = Date.now();
        const storagePath = `report-screenshots/${currentUser?.uid || 'anonymous'}/${timestamp}-${file.name}`;
        const storageRef = ref(storage, storagePath);

        const metadata = {
          contentType: file.type,
          customMetadata: {
            uploadedBy: currentUser?.uid || 'anonymous',
            originalName: file.name
          }
        };

        await uploadBytes(storageRef, file, metadata);
        const publicUrl = `https://storage.googleapis.com/${storageRef.bucket}/${storageRef.fullPath}`;
        return publicUrl;
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      
      setReport(prev => ({
        ...prev,
        screenshots: [...prev.screenshots, ...uploadedUrls]
      }));

      setMessage({
        text: `Successfully uploaded ${uploadedUrls.length} screenshot${uploadedUrls.length !== 1 ? 's' : ''}!`,
        type: 'success'
      });
    } catch (error) {
      console.error('Upload error:', error);
      setMessage({
        text: `Upload failed: ${error.message}`,
        type: 'error'
      });
    } finally {
      setLoading(false);
      setShowMessage(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const browserInfo = {
        userAgent: navigator.userAgent,
        screenSize: `${window.innerWidth}x${window.innerHeight}`,
        url: window.location.href
      };

      const reportData = {
        ...report,
        status: 'new',
        submittedBy: currentUser ? {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName
        } : null,
        browserInfo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'reports'), reportData);

      setMessage({
        text: 'Thank you for your report! We will look into it as soon as possible.',
        type: 'success'
      });

      // Reset form
      setReport({
        type: 'bug',
        title: '',
        description: '',
        category: 'ui',
        priority: 'medium',
        contactEmail: currentUser?.email || '',
        screenshots: []
      });
    } catch (error) {
      console.error('Error submitting report:', error);
      setMessage({
        text: 'Failed to submit report. Please try again.',
        type: 'error'
      });
    } finally {
      setLoading(false);
      setShowMessage(true);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Paper
          elevation={3}
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <BugReportIcon
              sx={{
                fontSize: 48,
                color: 'primary.main',
                mb: 2
              }}
            />
            <Typography variant="h4" component="h1" gutterBottom>
              Report an Issue
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Help us improve by reporting any bugs, issues, or suggestions you encounter.
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={report.type}
                    label="Type"
                    onChange={(e) => setReport(prev => ({ ...prev, type: e.target.value }))}
                  >
                    <MenuItem value="bug">Bug Report</MenuItem>
                    <MenuItem value="complaint">Complaint</MenuItem>
                    <MenuItem value="suggestion">Suggestion</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={report.category}
                    label="Category"
                    onChange={(e) => setReport(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <MenuItem value="ui">User Interface</MenuItem>
                    <MenuItem value="functionality">Functionality</MenuItem>
                    <MenuItem value="content">Content</MenuItem>
                    <MenuItem value="performance">Performance</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Title"
                  value={report.title}
                  onChange={(e) => setReport(prev => ({ ...prev, title: e.target.value }))}
                  required
                  placeholder="Brief description of the issue"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  label="Description"
                  value={report.description}
                  onChange={(e) => setReport(prev => ({ ...prev, description: e.target.value }))}
                  required
                  placeholder="Please provide as much detail as possible about the issue..."
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={report.priority}
                    label="Priority"
                    onChange={(e) => setReport(prev => ({ ...prev, priority: e.target.value }))}
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="email"
                  label="Contact Email"
                  value={report.contactEmail}
                  onChange={(e) => setReport(prev => ({ ...prev, contactEmail: e.target.value }))}
                  required
                  placeholder="Your email for follow-up"
                />
              </Grid>

              <Grid item xs={12}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="screenshot-upload"
                  type="file"
                  multiple
                  onChange={handleScreenshotUpload}
                />
                <label htmlFor="screenshot-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    fullWidth
                    disabled={loading}
                  >
                    {loading ? (
                      <CircularProgress size={24} />
                    ) : (
                      'Upload Screenshots (Optional)'
                    )}
                  </Button>
                </label>
                {report.screenshots.length > 0 && (
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    {report.screenshots.length} screenshot{report.screenshots.length !== 1 ? 's' : ''} uploaded
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                >
                  {loading ? (
                    <CircularProgress size={24} />
                  ) : (
                    'Submit Report'
                  )}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      </Box>

      <Snackbar
        open={showMessage}
        autoHideDuration={6000}
        onClose={() => setShowMessage(false)}
      >
        <Alert
          onClose={() => setShowMessage(false)}
          severity={message.type}
          sx={{ width: '100%' }}
        >
          {message.text}
        </Alert>
      </Snackbar>
    </Container>
  );
} 