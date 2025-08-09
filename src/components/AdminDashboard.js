import React, { useState, useRef, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Box,
  Grid,
  MenuItem,
  Snackbar,
  Alert,
  Rating,
  InputAdornment,
  IconButton,
  CircularProgress,
  Divider,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { db, storage } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import PreviewIcon from '@mui/icons-material/Preview';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import LinkIcon from '@mui/icons-material/Link';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';

export default function AdminDashboard() {
  const { currentUser, logout, error: authError } = useAuth();
  const [message, setMessage] = useState({ text: '', type: 'success' });
  const [showMessage, setShowMessage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const fileInputRef = useRef();

  const [review, setReview] = useState({
    title: '',
    category: '',
    price: '',
    images: [],
    summary: '',
    specs: {
      "Blade Length": '',
      "Steel Type": '',
      "Handle Material": '',
      "Handle Shape": '',
      "Weight": '',
      "Maker": ''
    },
    pros: [''],
    cons: [''],
    detailedReview: '',
    rating: 5
  });

  const [imageUrl, setImageUrl] = useState('');
  const [urlError, setUrlError] = useState('');

  const categories = ["EDC", "Tactical", "Premium EDC", "Hunting", "Kitchen"];

  // Show auth errors if any
  useEffect(() => {
    if (authError) {
      setMessage({ text: authError, type: 'error' });
      setShowMessage(true);
    }
  }, [authError]);

  // Verify user is logged in
  useEffect(() => {
    if (!currentUser) {
      setMessage({
        text: 'You must be logged in to access this page',
        type: 'error'
      });
      setShowMessage(true);
    }
  }, [currentUser]);

  const handleSpecChange = (field, value) => {
    setReview(prev => ({
      ...prev,
      specs: {
        ...prev.specs,
        [field]: value
      }
    }));
  };

  const handleProsCons = (type, index, value) => {
    setReview(prev => ({
      ...prev,
      [type]: prev[type].map((item, i) => i === index ? value : item)
    }));
  };

  const addProCon = (type) => {
    setReview(prev => ({
      ...prev,
      [type]: [...prev[type], '']
    }));
  };

  const validateImageUrl = async (url) => {
    if (!url) return false;
    try {
      const response = await fetch(url);
      const contentType = response.headers.get('content-type');
      return contentType.startsWith('image/');
    } catch (error) {
      return false;
    }
  };

  const handleImagePreview = async (imageType) => {
    const imageUrl = review.images[imageType];
    if (imageUrl) {
      const isValid = await validateImageUrl(imageUrl);
      if (isValid) {
        setMessage({ text: `${imageType.charAt(0).toUpperCase() + imageType.slice(1)} image URL is valid!`, type: 'success' });
      } else {
        setMessage({ text: `Invalid ${imageType} image URL. Please provide a direct link to an image.`, type: 'error' });
      }
      setShowMessage(true);
    }
  };

  const handleImageChange = (imageType, value) => {
    setReview(prev => ({
      ...prev,
      images: Array.isArray(prev.images) ?
        prev.images.map(img => ({
          ...img,
          type: imageType === img.type ? value : img.type
        })) : []
    }));
  };

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) {
      setMessage({ text: 'No files selected', type: 'error' });
      setShowMessage(true);
      return;
    }

    setUploadLoading(true);
    console.log('Starting file upload process...');

    try {
      // Ensure user is authenticated
      if (!currentUser?.uid) {
        throw new Error('You must be logged in to upload images');
      }

      const uploadPromises = files.map(async (file, index) => {
        try {
          console.log(`Processing file ${index + 1}/${files.length}:`, {
            name: file.name,
            type: file.type,
            size: file.size
          });

          // Validate file type
          if (!file.type.startsWith('image/')) {
            throw new Error(`${file.name} is not an image file (type: ${file.type})`);
          }

          // Validate file size (max 5MB)
          if (file.size > 5 * 1024 * 1024) {
            throw new Error(`${file.name} exceeds 5MB size limit (size: ${file.size} bytes)`);
          }

          // Create storage path with sanitized filename
          const timestamp = Date.now();
          const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
          const storagePath = `knife-images/${currentUser.uid}/${timestamp}-${sanitizedName}`;

          console.log('Uploading to storage path:', storagePath);

          // Create storage reference
          const storageRef = ref(storage, storagePath);

          // Create metadata with content type and CORS settings
          const metadata = {
            contentType: file.type,
            customMetadata: {
              uploadedBy: currentUser.uid,
              originalName: file.name
            },
            cacheControl: 'public, max-age=31536000'
          };

          // Upload file with metadata
          console.log('Starting upload to Firebase Storage...');
          const uploadResult = await uploadBytes(storageRef, file, metadata);
          console.log('Upload successful:', uploadResult);

          // Get public URL instead of signed URL
          const publicUrl = `https://storage.googleapis.com/${storageRef.bucket}/${storageRef.fullPath}`;
          console.log('Public URL obtained:', publicUrl);

          return {
            url: publicUrl,
            type: 'Main View',
            caption: '',
            name: file.name,
            path: storagePath
          };
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error);
          throw new Error(`Failed to process ${file.name}: ${error.message}`);
        }
      });

      console.log('Waiting for all uploads to complete...');
      const uploadedImages = await Promise.all(uploadPromises);
      console.log('All uploads completed:', uploadedImages);
      
      setReview(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedImages]
      }));

      setMessage({ 
        text: `Successfully uploaded ${uploadedImages.length} image${uploadedImages.length !== 1 ? 's' : ''}!`, 
        type: 'success' 
      });
    } catch (error) {
      console.error('Upload error:', error);
      setMessage({ 
        text: `Upload failed: ${error.message}`, 
        type: 'error' 
      });
    } finally {
      setUploadLoading(false);
      setShowMessage(true);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleImageTypeChange = (index, newType) => {
    setReview(prev => ({
      ...prev,
      images: prev.images.map((img, i) =>
        i === index ? { ...img, type: newType } : img
      )
    }));
  };

  const handleImageCaptionChange = (index, newCaption) => {
    setReview(prev => ({
      ...prev,
      images: prev.images.map((img, i) =>
        i === index ? { ...img, caption: newCaption } : img
      )
    }));
  };

  const handleRemoveImage = (index) => {
    setReview(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const imageTypes = [
    'Main View',
    'Spine Shot',
    'Choil Shot',
    'Handle Detail',
    'Action Shot',
    'Size Comparison',
    'Other'
  ];

  const handleUrlImageAdd = async () => {
    if (!imageUrl.trim()) {
      setUrlError('Please enter an image URL');
      return;
    }

    setUploadLoading(true);
    try {
      const isValid = await validateImageUrl(imageUrl);
      if (!isValid) {
        setUrlError('Invalid image URL. Please provide a direct link to an image.');
        return;
      }

      setReview(prev => ({
        ...prev,
        images: Array.isArray(prev.images) ?
          [...prev.images, {
            url: imageUrl,
            type: 'Main View',
            caption: ''
          }] : [{
            url: imageUrl,
            type: 'Main View',
            caption: ''
          }]
      }));

      setImageUrl('');
      setUrlError('');
      setMessage({
        text: 'Image URL added successfully!',
        type: 'success'
      });
    } catch (error) {
      setUrlError('Error validating image URL. Please try again.');
    } finally {
      setUploadLoading(false);
      setShowMessage(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Add review to Firestore with user information
      const reviewData = {
        ...review,
        createdAt: new Date(),
        authorId: currentUser.uid,
        authorName: currentUser.displayName || 'Anonymous Admin',
        authorEmail: currentUser.email,
        updatedAt: new Date()
      };

      const docRef = await addDoc(collection(db, 'reviews'), reviewData);

      setMessage({
        text: 'Review created successfully!',
        type: 'success'
      });
      setShowMessage(true);
      
      // Reset form
      setReview({
        title: '',
        category: '',
        price: '',
        images: [],
        summary: '',
        specs: {
          "Blade Length": '',
          "Steel Type": '',
          "Handle Material": '',
          "Handle Shape": '',
          "Weight": '',
          "Maker": ''
        },
        pros: [''],
        cons: [''],
        detailedReview: '',
        rating: 5
      });
    } catch (error) {
      console.error('Error creating review:', error);
      setMessage({
        text: 'Failed to create review. Please try again.',
        type: 'error'
      });
      setShowMessage(true);
    }

    setLoading(false);
  };

  const renderImageSection = () => (
    <Grid item xs={12}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Knife Images
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Add Images
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Box sx={{
                p: 2,
                border: '2px dashed',
                borderColor: 'grey.300',
                borderRadius: 1,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'grey.50'
                }
              }}
                onClick={() => fileInputRef.current.click()}
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
                <AddPhotoAlternateIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography>
                  Click to Upload Images
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Max 5MB per image
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  label="Image URL"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setUrlError('');
                  }}
                  error={!!urlError}
                  helperText={urlError}
                  placeholder="https://example.com/knife-image.jpg"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleUrlImageAdd}
                          disabled={uploadLoading || !imageUrl.trim()}
                        >
                          <AddIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant="subtitle1" gutterBottom>
          Added Images ({review.images.length})
        </Typography>

        <Grid container spacing={2}>
          {review.images.map((image, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card>
                <CardMedia
                  component="img"
                  height="200"
                  image={image.url}
                  alt={`Knife image ${index + 1}`}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ pt: 2, pb: 1 }}>
                  <FormControl fullWidth size="small" sx={{ mb: 1 }}>
                    <InputLabel>Image Type</InputLabel>
                    <Select
                      value={image.type}
                      label="Image Type"
                      onChange={(e) => handleImageTypeChange(index, e.target.value)}
                    >
                      {imageTypes.map((type) => (
                        <MenuItem key={type} value={type}>
                          {type}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Add caption"
                    value={image.caption}
                    onChange={(e) => handleImageCaptionChange(index, e.target.value)}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Source: {image.url.startsWith('data:') ? 'Uploaded File' : 'URL'}
                  </Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end' }}>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleRemoveImage(index)}
                    title="Remove Image"
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {review.images.length === 0 && (
          <Box
            sx={{
              textAlign: 'center',
              py: 4,
              bgcolor: 'grey.50',
              borderRadius: 1
            }}
          >
            <Typography color="text.secondary">
              No images added yet. Upload files or add image URLs above.
            </Typography>
          </Box>
        )}
      </Paper>
    </Grid>
  );

  const renderBasicInfoSection = () => (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Basic Information
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Title"
            value={review.title}
            onChange={(e) => setReview(prev => ({ ...prev, title: e.target.value }))}
            required
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            select
            label="Category"
            value={review.category}
            onChange={(e) => setReview(prev => ({ ...prev, category: e.target.value }))}
            required
          >
            {categories.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            label="Price"
            value={review.price}
            onChange={(e) => setReview(prev => ({ ...prev, price: e.target.value }))}
            required
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Summary"
            value={review.summary}
            onChange={(e) => setReview(prev => ({ ...prev, summary: e.target.value }))}
            multiline
            rows={2}
            required
            helperText="Brief overview of the knife (2-3 sentences)"
          />
        </Grid>
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography component="legend">Overall Rating</Typography>
            <Rating
              value={review.rating}
              onChange={(event, newValue) => {
                setReview(prev => ({ ...prev, rating: newValue }));
              }}
              precision={0.5}
              size="large"
            />
            <Typography color="text.secondary">
              ({review.rating} out of 5)
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );

  const renderSpecificationsSection = () => (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Knife Specifications
      </Typography>
      <Grid container spacing={3}>
        {Object.entries(review.specs).map(([key, value]) => (
          <Grid item xs={12} md={6} key={key}>
            <TextField
              fullWidth
              label={key}
              value={value}
              onChange={(e) => handleSpecChange(key, e.target.value)}
              required
            />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );

  const renderProsConsSection = () => (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Pros & Cons
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" gutterBottom>
            Pros
          </Typography>
          {review.pros.map((pro, index) => (
            <Box key={index} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label={`Pro ${index + 1}`}
                value={pro}
                onChange={(e) => handleProsCons('pros', index, e.target.value)}
              />
            </Box>
          ))}
          <Button
            onClick={() => addProCon('pros')}
            startIcon={<AddIcon />}
            size="small"
          >
            Add Pro
          </Button>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" gutterBottom>
            Cons
          </Typography>
          {review.cons.map((con, index) => (
            <Box key={index} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label={`Con ${index + 1}`}
                value={con}
                onChange={(e) => handleProsCons('cons', index, e.target.value)}
              />
            </Box>
          ))}
          <Button
            onClick={() => addProCon('cons')}
            startIcon={<AddIcon />}
            size="small"
          >
            Add Con
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );

  const renderDetailedReviewSection = () => (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Detailed Review
      </Typography>
      <TextField
        fullWidth
        multiline
        rows={8}
        value={review.detailedReview}
        onChange={(e) => setReview(prev => ({ ...prev, detailedReview: e.target.value }))}
        required
        placeholder="Write your comprehensive review here. Consider covering aspects like:
• First impressions and unboxing
• Build quality and materials
• Ergonomics and handling
• Cutting performance
• Value for money
• Comparison with similar knives"
      />
    </Paper>
  );

  // If not logged in, show message
  if (!currentUser) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Alert severity="error">
          You must be logged in to access this page.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ my: 8 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Admin Dashboard
        </Typography>
        <Button variant="outlined" color="primary" onClick={logout}>
          Logout
        </Button>
      </Box>

      <Box component="form" onSubmit={handleSubmit}>
        {renderBasicInfoSection()}
        {renderImageSection()}
        {renderSpecificationsSection()}
        {renderProsConsSection()}
        {renderDetailedReviewSection()}

        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => {
                if (window.confirm('Are you sure you want to reset the form?')) {
                  setReview({
                    title: '',
                    category: '',
                    price: '',
                    images: [],
                    summary: '',
                    specs: {
                      "Blade Length": '',
                      "Steel Type": '',
                      "Handle Material": '',
                      "Handle Shape": '',
                      "Weight": '',
                      "Maker": ''
                    },
                    pros: [''],
                    cons: [''],
                    detailedReview: '',
                    rating: 5
                  });
                }
              }}
            >
              Reset Form
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : null}
            >
              {loading ? 'Publishing...' : 'Publish Review'}
            </Button>
          </Box>
        </Paper>
      </Box>

      <Snackbar
        open={showMessage}
        autoHideDuration={6000}
        onClose={() => setShowMessage(false)}
      >
        <Alert severity={message.type} onClose={() => setShowMessage(false)}>
          {message.text}
        </Alert>
      </Snackbar>
    </Container>
  );
} 