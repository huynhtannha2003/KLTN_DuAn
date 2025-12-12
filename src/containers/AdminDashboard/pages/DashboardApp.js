// material
import { Box, Grid, Container, Typography, Paper } from "@mui/material";
import { styled } from "@mui/material/styles";
// components
import Page from "../components/Page";
import {
  AppTasks,
  AppNewUsers,
  AppTotalDoctors,
  AppTotalHealthAppointmentDone,
  AppNewsUpdate,
  AppOrderTimeline,
  AppTopFourVipPatient,
  AppTopThreeDoctorsOfTheYear,
  AppRevenueByDateRange,
  AppTrafficBySite,
  AppCurrentSubject,
  AppMonthlyRevenueSpecialty,
} from "../sections/@dashboard/app";

import AppWeeklyRevenue from "../sections/@dashboard/app/AppWeeklyRevenue";
import { FormattedMessage } from 'react-intl';
import './DashboardApp.scss';

// ----------------------------------------------------------------------

const DashboardContainer = styled(Container)(({ theme }) => ({
  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
  minHeight: '100vh',
  paddingTop: theme.spacing(3),
  paddingBottom: theme.spacing(3),
}));

const HeaderBox = styled(Box)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.9)',
  backdropFilter: 'blur(10px)',
  borderRadius: theme.spacing(2),
  padding: theme.spacing(3),
  marginBottom: theme.spacing(4),
  border: '1px solid rgba(255, 255, 255, 0.5)',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
}));

const DashboardTitle = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #2c3e50 30%, #34495e 90%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
  fontWeight: 700,
  textAlign: 'center',
  textShadow: '0 2px 4px rgba(0,0,0,0.1)',
}));

export default function DashboardApp() {
  return (
    <Page title="Nha Khoa Hoàng Bình">
      <DashboardContainer maxWidth="xl">
        <HeaderBox>
          <DashboardTitle variant="h4">
            <FormattedMessage id={"admin-dashboard.dashboard.greeting"} />
          </DashboardTitle>
        </HeaderBox>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <AppWeeklyRevenue />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <AppNewUsers />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <AppTotalHealthAppointmentDone />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <AppTotalDoctors />
          </Grid>

          <Grid item xs={12} md={6} lg={8}>
            <AppRevenueByDateRange />
          </Grid>

          <Grid item xs={12} md={6} lg={4}>
            <AppTopFourVipPatient />
          </Grid>

          <Grid item xs={12} md={6} lg={8}>
            <AppMonthlyRevenueSpecialty />
          </Grid>

          {/* <Grid item xs={12} md={6} lg={4}>
            <AppCurrentSubject />
          </Grid> */}

          {/* <Grid item xs={12} md={6} lg={8}>
            <AppNewsUpdate />
          </Grid> */}

          {/* <Grid item xs={12} md={6} lg={4}>
            <AppOrderTimeline />
          </Grid> */}
          {/* 
          <Grid item xs={12} md={6} lg={4}>
            <AppTrafficBySite />
          </Grid> */}

          {/* <Grid item xs={12} md={6} lg={8}>
            <AppTasks />
          </Grid> */}
        </Grid>
      </DashboardContainer>
    </Page>
  );
}
