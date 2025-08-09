import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Rating,
  Chip,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton
} from '@mui/material';
import { db, storage } from '../firebase';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import { useAuth } from '../contexts/AuthContext';
import ReviewInteraction from './ReviewInteraction';

export default function ReviewDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const { isAdmin } = useAuth();

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const reviewRef = doc(db, 'reviews', id);
        const reviewSnap = await getDoc(reviewRef);

        if (reviewSnap.exists()) {
          const reviewData = { id: reviewSnap.id, ...reviewSnap.data() };
          console.log('Fetched review data:', reviewData);
          setReview(reviewData);
        } else {
          setError('Review not found');
        }
      } catch (err) {
        console.error('Error fetching review:', err);
        setError('Failed to load review. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchReview();
  }, [id]);

  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  const handleCloseImage = () => {
    setSelectedImage(null);
  };

  const getImages = (review) => {
    console.log('Getting images from review:', review);

    if (!review?.images) {
      console.log('No images found in review');
      return [];
    }

    if (!Array.isArray(review.images)) {
      console.log('Images is not an array:', review.images);
      return [];
    }

    if (review.images.length === 0) {
      console.log('Images array is empty');
      return [];
    }

    // Images are already in the correct format
    if (typeof review.images[0] === 'object' && review.images[0].url) {
      console.log('Images are in object format:', review.images);
      return review.images;
    }

    // Convert string URLs to objects
    if (typeof review.images[0] === 'string') {
      console.log('Converting string URLs to objects:', review.images);
      return review.images.map(url => ({
        url,
        caption: '',
        type: 'Main View'
      }));
    }

    console.log('Unknown image format:', review.images);
    return [];
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      // Delete images from Storage
      if (review.images && Array.isArray(review.images)) {
        for (const image of review.images) {
          const imageUrl = typeof image === 'string' ? image : image.url;
          if (imageUrl && imageUrl.includes('firebasestorage')) {
            const storageRef = ref(storage, imageUrl);
            try {
              await deleteObject(storageRef);
            } catch (error) {
              console.error('Error deleting image:', error);
            }
          }
        }
      }

      // Delete the review document
      await deleteDoc(doc(db, 'reviews', review.id));

      // Navigate back to reviews list
      navigate('/reviews');
    } catch (error) {
      console.error('Error deleting review:', error);
      setError('Failed to delete review. Please try again.');
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: 8, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 8 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!review) {
    return (
      <Container sx={{ mt: 8 }}>
        <Alert severity="info">Review not found</Alert>
      </Container>
    );
  }

  const images = getImages(review);
  console.log('Processed images:', images);

  return (
    <Container maxWidth="lg" sx={{ mt: 8, mb: 8 }}>
      <Box sx={{ position: 'relative', mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          {review.title}
        </Typography>
        {isAdmin && (
          <IconButton
            onClick={handleDeleteClick}
            sx={{
              position: 'absolute',
              top: 0,
              right: 0,
              bgcolor: 'background.paper',
              '&:hover': {
                bgcolor: 'error.light',
                color: 'white'
              }
            }}
          >
            <DeleteIcon />
          </IconButton>
        )}
      </Box>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          {review.title}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip label={review.category} color="primary" />
            <Chip label={review.price} />
          </Box>
          
          <Typography 
            variant="subtitle1" 
            color="text.secondary"
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 0.5,
              fontStyle: 'italic'
            }}
          >
            Written by {review.authorName || 'Anonymous Admin'}
            {review.createdAt && (
              <Typography component="span" variant="body2" color="text.secondary">
                {' • '}
                {new Date(review.createdAt.seconds * 1000).toLocaleDateString()}
              </Typography>
            )}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Rating value={review.rating} readOnly precision={0.5} />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            ({review.rating})
          </Typography>
        </Box>

        <Typography variant="subtitle1" color="text.secondary" paragraph>
          {review.summary}
        </Typography>
      </Box>

      {/* Images Section */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Images
        </Typography>
        {images.length > 0 ? (
          <Grid container spacing={3}>
            {images.map((image, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    cursor: 'pointer',
                    '&:hover': {
                      '& .image-overlay': {
                        opacity: 1
                      }
                    },
                    height: 350,
                    borderRadius: 2,
                    overflow: 'hidden',
                    boxShadow: 1
                  }}
                  onClick={() => handleImageClick(image)}
                >
                  <img
                    src={image.url}
                    alt={`${review.title} - View ${index + 1}`}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      backgroundColor: 'rgb(250, 250, 250)'
                    }}
                  />
                  <Box
                    className="image-overlay"
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      bgcolor: 'rgba(0,0,0,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0,
                      transition: 'opacity 0.2s',
                      color: 'white'
                    }}
                  >
                    <Typography variant="body1">
                      Click to view full size
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box
            sx={{
              textAlign: 'center',
              py: 4,
              bgcolor: 'grey.50',
              borderRadius: 1
            }}
          >
            <Typography color="text.secondary">
              No images available for this review.
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Image Dialog */}
      <Dialog
        open={!!selectedImage}
        onClose={handleCloseImage}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'black',
            maxHeight: '95vh'
          }
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <IconButton
            onClick={handleCloseImage}
            sx={{
              position: 'absolute',
              right: 16,
              top: 16,
              color: 'white',
              bgcolor: 'rgba(0,0,0,0.5)',
              '&:hover': {
                bgcolor: 'rgba(0,0,0,0.7)'
              },
              zIndex: 1
            }}
          >
            <CloseIcon />
          </IconButton>
          {selectedImage && (
            <Box
              sx={{
                width: '100%',
                height: '95vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 4
              }}
            >
              <img
                src={selectedImage.url}
                alt="Full size image"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain'
                }}
              />
            </Box>
          )}
        </Box>
      </Dialog>

      {/* Specifications */}
      {review.specs && Object.keys(review.specs).length > 0 && (
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Specifications
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(review.specs).map(([key, value]) => (
              <Grid item xs={12} sm={6} md={4} key={key}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {key}
                  </Typography>
                  <Typography variant="body1">{value}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      {/* Pros & Cons */}
      {(review.pros?.length > 0 || review.cons?.length > 0) && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {review.pros?.length > 0 && (
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Typography variant="h6" gutterBottom color="success.main">
                  Pros
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  {review.pros.map((pro, index) => (
                    <Typography component="li" key={index} paragraph>
                      {pro}
                    </Typography>
                  ))}
                </Box>
              </Paper>
            </Grid>
          )}
          {review.cons?.length > 0 && (
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Typography variant="h6" gutterBottom color="error.main">
                  Cons
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  {review.cons.map((con, index) => (
                    <Typography component="li" key={index} paragraph>
                      {con}
                    </Typography>
                  ))}
                </Box>
              </Paper>
            </Grid>
          )}
        </Grid>
      )}

      {/* Detailed Review */}
      {review.detailedReview && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Detailed Review
          </Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
            {review.detailedReview}
          </Typography>
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="delete-dialog-title"
      >
        <DialogTitle id="delete-dialog-title">
          Delete Review
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{review.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      <ReviewInteraction reviewId={review.id} />
    </Container>
  );
} 