// material
import { alpha, styled } from "@mui/material/styles";
import { Card, Typography } from "@mui/material";
// utils
import { fShortenNumber } from "../../../utils/formatNumber";
//
import Iconify from "../../../components/Iconify";
import React, { useState, useEffect } from "react";
import { getTotalDoctors } from "../../../../../services/userService";
import { FormattedMessage } from 'react-intl';
import { useNavigate } from 'react-router-domv6';

// ----------------------------------------------------------------------

const RootStyle = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(135deg, #81ecec 0%, #74b9ff 100%)',
  textAlign: "center",
  padding: theme.spacing(4),
  color: '#2d3436',
  cursor: "pointer",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  borderRadius: theme.spacing(2),
  border: '1px solid rgba(255, 255, 255, 0.3)',
  backdropFilter: 'blur(10px)',
  position: 'relative',
  overflow: 'hidden',
  boxShadow: '0 4px 20px rgba(129, 236, 236, 0.3)',
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: '0 8px 30px rgba(129, 236, 236, 0.4)',
  },
  "&::before": {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)',
    opacity: 0,
    transition: 'opacity 0.3s ease',
  },
  "&:hover::before": {
    opacity: 1,
  },
}));

const IconWrapperStyle = styled("div")(({ theme }) => ({
  margin: "auto",
  display: "flex",
  borderRadius: "50%",
  alignItems: "center",
  width: theme.spacing(9),
  height: theme.spacing(9),
  justifyContent: "center",
  marginBottom: theme.spacing(2),
  color: '#2d3436',
  background: 'rgba(255, 255, 255, 0.4)',
  backdropFilter: 'blur(10px)',
  border: '2px solid rgba(255, 255, 255, 0.5)',
  transition: 'all 0.3s ease',
  position: 'relative',
  zIndex: 1,
}));

// ----------------------------------------------------------------------

const TOTAL = 234;

export default function AppTotalDoctors() {
  const [totalDoctors, setTotalDoctors] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let fetchTotalDoctors = async () => {
      let res = await getTotalDoctors();
      if (res && res.errCode === 0) {
        let total = res.data.totalDoctors;
        if (total) {
          setTotalDoctors(total);
        }
      }
    };
    fetchTotalDoctors();
  }, []);

  const handleClick = () => {
    navigate('/admin-dashboard/manage-doctor');
  };

  return (
    <RootStyle onClick={handleClick}>
      <IconWrapperStyle>
        <Iconify icon="wpf:medical-doctor" width={24} height={24} />
      </IconWrapperStyle>
      <Typography 
        variant="h3" 
        sx={{ 
          fontWeight: 700, 
          mb: 1, 
          textShadow: '0 2px 4px rgba(0,0,0,0.1)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {fShortenNumber(totalDoctors)}
      </Typography>
      <Typography 
        variant="subtitle2" 
        sx={{ 
          opacity: 0.8, 
          fontWeight: 500,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <FormattedMessage id={"admin-dashboard.dashboard.total-doctors"} />
      </Typography>
    </RootStyle>
  );
}
