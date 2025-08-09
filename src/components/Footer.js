import React from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Link,
  Divider,
  IconButton,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';

function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'background.paper',
        py: 6,
        mt: 'auto',
        position: 'relative',
        width: '100%',
        borderTop: '1px solid',
        borderColor: 'divider',
        zIndex: 1,
        boxShadow: '0px -4px 10px rgba(0, 0, 0, 0.05)'
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" color="primary" gutterBottom>
              Knife Reviews
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Your trusted source for comprehensive knife reviews and expert analysis.
              We help enthusiasts make informed decisions about their next knife purchase.
            </Typography>
            <Box sx={{ mt: 2 }}>
              <IconButton color="primary" aria-label="Facebook" size="large">
                <FacebookIcon />
              </IconButton>
              <IconButton color="primary" aria-label="Twitter" size="large">
                <TwitterIcon />
              </IconButton>
              <IconButton color="primary" aria-label="Instagram" size="large">
                <InstagramIcon />
              </IconButton>
              <IconButton color="primary" aria-label="YouTube" size="large">
                <YouTubeIcon />
              </IconButton>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="h6" color="primary" gutterBottom>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Link
                component={RouterLink}
                to="/"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                Home
              </Link>
              <Link
                component={RouterLink}
                to="/reviews"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                Reviews
              </Link>
              <Link
                component={RouterLink}
                to="/about"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                About Us
              </Link>
              <Link
                component={RouterLink}
                to="/report-issue"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                Report Issue
              </Link>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="h6" color="primary" gutterBottom>
              Categories
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Link
                component={RouterLink}
                to="/reviews?category=edc"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                EDC Knives
              </Link>
              <Link
                component={RouterLink}
                to="/reviews?category=tactical"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                Tactical Knives
              </Link>
              <Link
                component={RouterLink}
                to="/reviews?category=kitchen"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                Kitchen Knives
              </Link>
              <Link
                component={RouterLink}
                to="/reviews?category=premium"
                color="text.secondary"
                sx={{
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                Premium Knives
              </Link>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4 }} />

        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 2, sm: 0 }
        }}>
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Knife Reviews. All rights reserved.
          </Typography>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link
              href="#"
              color="text.secondary"
              sx={{
                textDecoration: 'none',
                '&:hover': { color: 'primary.main' }
              }}
            >
              Privacy Policy
            </Link>
            <Link
              href="#"
              color="text.secondary"
              sx={{
                textDecoration: 'none',
                '&:hover': { color: 'primary.main' }
              }}
            >
              Terms of Service
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default Footer;