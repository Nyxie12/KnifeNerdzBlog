import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Typography,
  Grid,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  useTheme,
  useMediaQuery,
  Chip,
  Rating,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ExploreIcon from '@mui/icons-material/Explore';
import StarIcon from '@mui/icons-material/Star';
import BuildIcon from '@mui/icons-material/Build';
import EditIcon from '@mui/icons-material/Edit';
import { db, storage } from '../firebase';
import { collection, query, orderBy, limit, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '../contexts/AuthContext';

function Home() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [latestReview, setLatestReview] = useState(null);
  const [error, setError] = useState(null);
  const { isAdmin, currentUser } = useAuth();
  const [isImageVisible, setIsImageVisible] = useState(true);
  const imageRef = useRef(null);
  const heroSectionRef = useRef(null);

  // Fetch latest review
  useEffect(() => {
    const fetchReview = async () => {
      try {
        const reviewsRef = collection(db, 'reviews');
        const q = query(reviewsRef, orderBy('createdAt', 'desc'), limit(1));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const reviewData = {
            id: querySnapshot.docs[0].id,
            ...querySnapshot.docs[0].data()
          };
          setLatestReview(reviewData);
        }
      } catch (err) {
        console.error('Error fetching review:', err);
        setError('Failed to load content.');
      }
    };

    fetchReview();
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (imageRef.current && heroSectionRef.current) {
        const heroRect = heroSectionRef.current.getBoundingClientRect();
        const heroCenter = heroRect.top + (heroRect.height / 2);
        // Image is considered visible when hero section is in the top half of viewport
        const isVisible = heroCenter > 0 && heroCenter < window.innerHeight / 2;
        setIsImageVisible(isVisible);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial visibility

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        position: 'relative',
        zIndex: 0,
        minHeight: '100%'
      }}
    >
      <Box
        ref={heroSectionRef}
        sx={{
          bgcolor: '#000',
          color: 'text.primary',
          pt: { xs: 4, md: 6 },
          pb: { xs: 6, md: 8 },
          position: 'relative',
          overflow: 'hidden',
          zIndex: 0,
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(90deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.85) 50%, rgba(0,0,0,0.75) 100%), linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 100%)',
            zIndex: 1,
            mixBlendMode: 'multiply'
          }
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={4} alignItems="center">
            {/* Left column with text */}
            <Grid item xs={12} md={6}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3.5rem' },
                  mb: 2,
                  color: 'white',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                  lineHeight: 1.2
                }}
              >
                Expert Knife Reviews
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  fontWeight: 400,
                  color: 'grey.300',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
                  fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
                  lineHeight: 1.4
                }}
              >
                In-depth analysis and honest opinions from knife enthusiasts
              </Typography>
              <Button
                component={RouterLink}
                to="/reviews"
                variant="contained"
                size="large"
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  borderRadius: 2,
                  backgroundColor: 'white',
                  color: 'black',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  '&:hover': {
                    backgroundColor: 'grey.100',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 8px rgba(0,0,0,0.2)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                View Reviews
              </Button>
            </Grid>

            {/* Right column with image */}
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  p: 2
                }}
              >
                <Box
                  ref={imageRef}
                  component="img"
                  src="/home.png"
                  alt="Featured Damascus steel knives"
                  loading="eager"
                  sx={{
                    display: 'block',
                    width: '100%',
                    height: { xs: '400px', md: '500px' },
                    objectFit: 'contain',
                    borderRadius: 2,
                    backgroundColor: 'transparent',
                    transition: 'all 0.5s ease-in-out',
                    filter: isImageVisible ? 'brightness(1.5) contrast(1.3) saturate(1.2)' : 'brightness(0.4) contrast(1.1) saturate(0.7)',
                    opacity: isImageVisible ? 1 : 0.7,
                    mixBlendMode: 'normal',
                    zIndex: 3,
                    position: 'relative'
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Typography
          variant="h3"
          align="center"
          sx={{
            mb: 6,
            fontWeight: 600,
            fontSize: { xs: '2rem', md: '2.5rem' }
          }}
        >
          Why Choose Our Reviews
        </Typography>
        <Grid container spacing={4}>
          {[
            {
              icon: <ExploreIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
              title: "Expert Analysis",
              description: "In-depth testing and evaluation by knife experts with years of experience."
            },
            {
              icon: <StarIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
              title: "Unbiased Reviews",
              description: "Honest, thorough reviews focusing on real-world performance and value."
            },
            {
              icon: <BuildIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
              title: "Detailed Specifications",
              description: "Complete technical details and measurements for every knife reviewed."
            }
          ].map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: (theme) => theme.shadows[4]
                  },
                  borderRadius: 2
                }}
              >
                <CardContent sx={{
                  p: 4,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%'
                }}>
                  <Box sx={{
                    mb: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    color: 'white'
                  }}>
                    {React.cloneElement(feature.icon, {
                      sx: { fontSize: 40, color: 'inherit' }
                    })}
                  </Box>
                  <Typography
                    variant="h5"
                    component="h3"
                    gutterBottom
                    sx={{ mb: 2 }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{
                      maxWidth: '300px',
                      mx: 'auto'
                    }}
                  >
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Latest Review Section */}
      <Box sx={{ bgcolor: 'grey.50', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            align="center"
            sx={{
              mb: 6,
              fontWeight: 600,
              fontSize: { xs: '2rem', md: '2.5rem' }
            }}
          >
            Latest Review
          </Typography>

          {error ? (
            <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>
          ) : !latestReview ? (
            <Alert severity="info" sx={{ mb: 4 }}>No reviews available yet.</Alert>
          ) : (
            <Card
              sx={{
                borderRadius: 2,
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: (theme) => theme.shadows[8]
                }
              }}
            >
              <CardActionArea component={RouterLink} to={`/reviews/${latestReview.id}`}>
                <Grid container>
                  <Grid item xs={12} md={6}>
                    <Box
                      sx={{
                        position: 'relative',
                        paddingTop: '66.67%',
                        width: '100%',
                        backgroundColor: 'grey.100'
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={latestReview.images[0]?.url || '/placeholder-knife.jpg'}
                        alt={latestReview.title}
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          padding: 1,
                          backgroundColor: 'grey.50'
                        }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CardContent sx={{ p: 4 }}>
                      <Typography variant="h4" gutterBottom>
                        {latestReview.title}
                      </Typography>

                      <Box sx={{ mb: 2 }}>
                        <Chip
                          label={latestReview.category}
                          size="medium"
                          sx={{ mr: 1, mb: 1 }}
                        />
                        <Chip
                          label={latestReview.price}
                          size="medium"
                          color="primary"
                          sx={{ mb: 1 }}
                        />
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Rating
                          value={latestReview.rating}
                          readOnly
                          precision={0.5}
                          size="medium"
                        />
                        <Typography variant="body1" color="text.secondary" sx={{ ml: 1 }}>
                          ({latestReview.rating})
                        </Typography>
                      </Box>

                      <Typography variant="body1" paragraph sx={{ mb: 4 }}>
                        {latestReview.summary}
                      </Typography>

                      <Button
                        variant="contained"
                        size="large"
                        sx={{
                          px: 4,
                          py: 1.5,
                          borderRadius: 2
                        }}
                      >
                        Read Full Review
                      </Button>
                    </CardContent>
                  </Grid>
                </Grid>
              </CardActionArea>
            </Card>
          )}
        </Container>
      </Box>

      {/* Call to Action */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 }, textAlign: 'center' }}>
        <Typography
          variant="h3"
          sx={{
            mb: 3,
            fontWeight: 600,
            fontSize: { xs: '2rem', md: '2.5rem' }
          }}
        >
          Ready to Explore?
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Check out our comprehensive collection of knife reviews
        </Typography>
        <Button
          component={RouterLink}
          to="/reviews"
          variant="contained"
          size="large"
          sx={{
            px: 6,
            py: 2,
            fontSize: '1.1rem',
            borderRadius: 2
          }}
        >
          Browse All Reviews
        </Button>
      </Container>
    </Box>
  );
}

export default Home; 