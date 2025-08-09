import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  useTheme
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from 'recharts';
import { db } from '../firebase';
import { collection, query, getDocs } from 'firebase/firestore';

export default function ReportAnalytics({ reports }) {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalReports: 0,
    statusBreakdown: [],
    categoryBreakdown: [],
    typeBreakdown: [],
    priorityBreakdown: [],
    averageResponseTime: 0,
    recentTrends: []
  });

  useEffect(() => {
    if (!reports) return;
    
    // Calculate analytics from reports
    const statusCount = {};
    const categoryCount = {};
    const typeCount = {};
    const priorityCount = {};
    let totalResponseTime = 0;
    let resolvedCount = 0;

    reports.forEach(report => {
      // Status breakdown
      statusCount[report.status] = (statusCount[report.status] || 0) + 1;
      
      // Category breakdown
      categoryCount[report.category] = (categoryCount[report.category] || 0) + 1;
      
      // Type breakdown
      typeCount[report.type] = (typeCount[report.type] || 0) + 1;
      
      // Priority breakdown
      priorityCount[report.priority] = (priorityCount[report.priority] || 0) + 1;

      // Calculate response time for resolved reports
      if (report.status === 'resolved') {
        const createdAt = report.createdAt instanceof Date ? report.createdAt : report.createdAt.toDate();
        const updatedAt = report.updatedAt instanceof Date ? report.updatedAt : report.updatedAt.toDate();
        totalResponseTime += (updatedAt - createdAt) / (1000 * 60 * 60); // Convert to hours
        resolvedCount++;
      }
    });

    const analyticsData = {
      totalReports: reports.length,
      statusBreakdown: Object.entries(statusCount).map(([name, value]) => ({ name, value })),
      categoryBreakdown: Object.entries(categoryCount).map(([name, value]) => ({ name, value })),
      typeBreakdown: Object.entries(typeCount).map(([name, value]) => ({ name, value })),
      priorityBreakdown: Object.entries(priorityCount).map(([name, value]) => ({ name, value })),
      averageResponseTime: resolvedCount > 0 ? (totalResponseTime / resolvedCount).toFixed(1) : 0
    };

    setAnalytics(analyticsData);
    setLoading(false);
  }, [reports]);

  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.error.main,
    theme.palette.warning.main,
    theme.palette.success.main,
    theme.palette.info.main
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        Report Analytics
      </Typography>

      <Grid container spacing={3}>
        {/* Summary Cards */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Reports
              </Typography>
              <Typography variant="h4">
                {analytics.totalReports}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Open Reports
              </Typography>
              <Typography variant="h4">
                {analytics.statusBreakdown.find(s => s.name === 'new')?.value || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Avg. Response Time
              </Typography>
              <Typography variant="h4">
                {analytics.averageResponseTime}h
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Resolution Rate
              </Typography>
              <Typography variant="h4">
                {((analytics.statusBreakdown.find(s => s.name === 'resolved')?.value || 0) / analytics.totalReports * 100).toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Status Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.statusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {analytics.statusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Category Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill={theme.palette.primary.main} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Report Types
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.typeBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {analytics.typeBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Priority Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.priorityBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill={theme.palette.error.main} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
} 