import React from 'react';
import { Container, Typography, Paper, Box, Grid } from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import SearchIcon from '@mui/icons-material/Search';
import RateReviewIcon from '@mui/icons-material/RateReview';

function About() {
  const features = [
    {
      icon: <BuildIcon sx={{ fontSize: 40 }} />,
      title: "Expert Analysis",
      description: "We thoroughly test each knife in real-world conditions to provide you with accurate, unbiased reviews."
    },
    {
      icon: <SearchIcon sx={{ fontSize: 40 }} />,
      title: "In-Depth Research",
      description: "Our reviews include detailed specifications, materials analysis, and comprehensive performance evaluations."
    },
    {
      icon: <RateReviewIcon sx={{ fontSize: 40 }} />,
      title: "Honest Reviews",
      description: "We provide transparent, honest reviews based on actual usage and testing, never influenced by manufacturers."
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ my: 8 }}>
      <Box textAlign="center" mb={6}>
        <Typography variant="h3" component="h1" gutterBottom>
          About Knife Reviews
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ mb: 4 }}>
          Your Trusted Source for Comprehensive Knife Reviews
        </Typography>
      </Box>

      <Paper sx={{ p: 4, mb: 4 }}>
        <Typography variant="body1" paragraph>
          Welcome to Knife Reviews, your premier destination for in-depth analysis and reviews of knives across all categories.
          Our mission is to provide knife enthusiasts, collectors, and everyday users with detailed, honest, and comprehensive
          reviews to help make informed purchasing decisions.
        </Typography>

        <Typography variant="body1" paragraph>
          With years of experience in testing and evaluating knives, we understand what makes a knife truly exceptional.
          Our reviews cover everything from everyday carry (EDC) knives to tactical, hunting, and kitchen knives. We focus
          on practical aspects like build quality, materials, ergonomics, and real-world performance.
        </Typography>
      </Paper>

      <Typography variant="h4" gutterBottom sx={{ mb: 4, textAlign: 'center' }}>
        What Sets Us Apart
      </Typography>

      <Grid container spacing={4}>
        {features.map((feature, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Paper sx={{ p: 3, height: '100%', textAlign: 'center' }}>
              <Box sx={{ color: 'primary.main', mb: 2 }}>
                {feature.icon}
              </Box>
              <Typography variant="h6" gutterBottom>
                {feature.title}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {feature.description}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 4, mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Our Review Process
        </Typography>
        <Typography variant="body1" paragraph>
          Each knife we review goes through a rigorous testing process that includes:
        </Typography>
        <ul>
          <li>Initial quality assessment and documentation</li>
          <li>Edge retention testing</li>
          <li>Ergonomics evaluation</li>
          <li>Daily use testing</li>
          <li>Durability assessment</li>
          <li>Value for money analysis</li>
        </ul>
      </Paper>
    </Container>
  );
}

export default About; 