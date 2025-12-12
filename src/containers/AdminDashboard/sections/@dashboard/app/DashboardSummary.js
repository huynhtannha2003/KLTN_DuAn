import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Card, CardContent } from '@mui/material';
import { styled } from '@mui/material/styles';
import { FormattedMessage } from 'react-intl';
import CountUp from 'react-countup';

const SummaryCard = styled(Card)(({ theme, gradient }) => ({
  background: gradient,
  color: '#ffffff',
  borderRadius: theme.spacing(2),
  border: '1px solid rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(10px)',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-4px) scale(1.02)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    opacity: 0,
    transition: 'opacity 0.3s ease',
  },
  '&:hover::before': {
    opacity: 1,
  },
}));

const SummaryTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  marginBottom: theme.spacing(1),
  opacity: 0.9,
  position: 'relative',
  zIndex: 1,
}));

const SummaryValue = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  fontSize: '2rem',
  textShadow: '0 2px 4px rgba(0,0,0,0.1)',
  position: 'relative',
  zIndex: 1,
}));

const DashboardSummary = ({ weeklyRevenue, newUsers, appointments, doctors }) => {
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    setAnimationKey(prev => prev + 1);
  }, [weeklyRevenue, newUsers, appointments, doctors]);

  const summaryData = [
    {
      title: 'Doanh thu tuần',
      value: weeklyRevenue || 0,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      format: 'currency'
    },
    {
      title: 'Người dùng mới',
      value: newUsers || 0,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      format: 'number'
    },
    {
      title: 'Cuộc hẹn hoàn thành',
      value: appointments || 0,
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      format: 'number'
    },
    {
      title: 'Tổng bác sĩ',
      value: doctors || 0,
      gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      format: 'number',
      textColor: '#2c3e50'
    }
  ];

  const formatValue = (value, format) => {
    if (format === 'currency') {
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
      }).format(value);
    }
    return value.toLocaleString();
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Typography 
        variant="h5" 
        sx={{ 
          mb: 3, 
          textAlign: 'center',
          background: 'linear-gradient(45deg, #ffffff 30%, #f0f8ff 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontWeight: 700,
        }}
      >
        Tổng quan hệ thống
      </Typography>
      <Grid container spacing={3}>
        {summaryData.map((item, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <SummaryCard gradient={item.gradient}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <SummaryTitle variant="subtitle1" sx={{ color: item.textColor || '#ffffff' }}>
                  {item.title}
                </SummaryTitle>
                <SummaryValue variant="h4" sx={{ color: item.textColor || '#ffffff' }}>
                  {item.format === 'currency' ? (
                    <CountUp
                      key={animationKey}
                      start={0}
                      end={item.value}
                      duration={2}
                      separator=","
                      prefix="₫"
                    />
                  ) : (
                    <CountUp
                      key={animationKey}
                      start={0}
                      end={item.value}
                      duration={2}
                      separator=","
                    />
                  )}
                </SummaryValue>
              </CardContent>
            </SummaryCard>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default DashboardSummary;