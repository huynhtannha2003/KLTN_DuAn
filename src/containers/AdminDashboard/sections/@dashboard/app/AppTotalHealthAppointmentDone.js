// material
import { alpha, styled } from "@mui/material/styles";
import { Card, Typography } from "@mui/material";
// utils
import { fShortenNumber } from "../../../utils/formatNumber";
//
import Iconify from "../../../components/Iconify";
import React, { useState, useEffect } from "react";
import { getTotalHealthAppointmentDone } from "../../../../../services/userService";
import { FormattedMessage } from 'react-intl';
import { useSelector } from "react-redux";
import HealthAppointmentDoneModal from "./modals/HealthAppointmentDoneModal";

// ----------------------------------------------------------------------

const RootStyle = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(135deg, #fd79a8 0%, #e84393 100%)',
  textAlign: "center",
  padding: theme.spacing(4),
  color: '#ffffff',
  cursor: "pointer",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  borderRadius: theme.spacing(2),
  border: '1px solid rgba(255, 255, 255, 0.2)',
  backdropFilter: 'blur(10px)',
  position: 'relative',
  overflow: 'hidden',
  boxShadow: '0 4px 20px rgba(253, 121, 168, 0.3)',
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: '0 8px 30px rgba(253, 121, 168, 0.4)',
  },
  "&::before": {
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
  color: '#ffffff',
  background: 'rgba(255, 255, 255, 0.25)',
  backdropFilter: 'blur(10px)',
  border: '2px solid rgba(255, 255, 255, 0.3)',
  transition: 'all 0.3s ease',
  position: 'relative',
  zIndex: 1,
}));

// ----------------------------------------------------------------------

const TOTAL = 1723315;

export default function AppTotalHealthAppointmentDone() {
  const [totalHealthApointmentDone, setTotalHealthApointmentDone] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const language = useSelector(state => state.app.language);

  useEffect(() => {
    let fetchTotalHealthApointmentDone = async () => {
      let res = await getTotalHealthAppointmentDone();
      if (res && res.errCode === 0) {
        let total = res.data.totalHealthApointmentDone;
        if (total) {
          setTotalHealthApointmentDone(total);
        }
      }
    };
    fetchTotalHealthApointmentDone();
  }, []);

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  return (
    <>
      <RootStyle onClick={toggleModal}>
        <IconWrapperStyle>
          <Iconify icon="icon-park:appointment" width={24} height={24} />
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
          {fShortenNumber(totalHealthApointmentDone)}
        </Typography>
        <Typography 
          variant="subtitle2" 
          sx={{ 
            opacity: 0.9, 
            fontWeight: 500,
            position: 'relative',
            zIndex: 1,
          }}
        >
          <FormattedMessage id={"admin-dashboard.dashboard.total-health-appointment-done"} />
        </Typography>
      </RootStyle>

      <HealthAppointmentDoneModal
        isOpen={isModalOpen}
        toggle={toggleModal}
        language={language}
      />
    </>
  );
}
