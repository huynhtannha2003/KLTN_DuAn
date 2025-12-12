import PropTypes from "prop-types";
import { useEffect } from "react";
import { Link as RouterLink, useLocation } from "react-router-domv6";
import "./DashboardSidebar.scss";
// material
import { styled } from "@mui/material/styles";
import {
  Box,
  Link,
  Button,
  Drawer,
  Typography,
  Avatar,
  Stack,
} from "@mui/material";
// mocks_
import account from "../../_mocks_/account";
// hooks
import useResponsive from "../../hooks/useResponsive";
// components
import Logo from "../../components/Logo";
import Scrollbar from "../../components/Scrollbar";
import NavSection from "../../components/NavSection";
//

import sidebarConfig from "./SidebarConfig";
import sidebarConfigVi from "./sidebarConfigVi";

import sidebarConfigDoctor from "./SidebarConfigDoctor";
import SidebarConfigDoctorVi from "./SidebarConfigDoctorVi";
import LanguagePopover from "./LanguagePopover";

import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { USER_ROLE, USER_POSITION } from "../../../../utils";
import SidebarConfigUserVi from "./SidebarConfigUserVi";
import SidebarConfigUser from "./SidebarConfigUser";
// ----------------------------------------------------------------------

const DRAWER_WIDTH = 280;

const RootStyle = styled("div")(({ theme }) => ({
  [theme.breakpoints.up("lg")]: {
    flexShrink: 0,
    width: DRAWER_WIDTH,
  },
}));

const AccountStyle = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(2.5),
  borderRadius: 16,
  background: "linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)",
  color: "#ffffff",
  boxShadow: "0 4px 20px rgba(116, 185, 255, 0.25)",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  position: "relative",
  overflow: "hidden",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
    opacity: 0,
    transition: "opacity 0.3s ease",
  },
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 30px rgba(116, 185, 255, 0.3)",
    "&::before": {
      opacity: 1,
    }
  }
}));

// ----------------------------------------------------------------------

DashboardSidebar.propTypes = {
  isOpenSidebar: PropTypes.bool,
  onCloseSidebar: PropTypes.func,
};

export default function DashboardSidebar({ isOpenSidebar, onCloseSidebar }) {
  const { pathname } = useLocation();

  const isDesktop = useResponsive("up", "lg");

  const { isLoggedIn, userInfo, language } = useSelector((state) => ({
    isLoggedIn: state.user.isLoggedIn,
    userInfo: state.user.userInfo,
    language: state.app.language,
  }));

  const [userInfoState, setUserInfoState] = useState({});
  const [imageBase64State, setImageBase64State] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    setUserInfoState(userInfo);
    let imageBase64 = "";
    if (userInfo && userInfo.image) {
      imageBase64 = new Buffer(userInfo.image, "base64").toString("binary");
      setImageBase64State(imageBase64);
    }

    //name
    let nameCopy = "";
    if (userInfo && userInfo.lastName && userInfo.firstName) {
      nameCopy = `${userInfo.lastName} ${userInfo.firstName}`;
      setName(nameCopy);
    }
    if (userInfo && userInfo.lastName && userInfo.firstName === null) {
      nameCopy = `${userInfo.lastName}`;
      setName(nameCopy);
    }
    if (userInfo && userInfo.lastName === null && userInfo.firstName) {
      nameCopy = `${userInfo.firstName}`;
      setName(nameCopy);
    }

    //role
    if (userInfo && userInfo.roleId && userInfo.roleId === USER_ROLE.ADMIN) {
      setRole("ADMIN");
    }
    if (userInfo && userInfo.roleId && userInfo.roleId === USER_ROLE.DOCTOR) {
      setRole("DOCTOR");
    }
    if (userInfo && userInfo.roleId && userInfo.roleId === USER_ROLE.USER) {
      setRole("USER");
    }
    if (
      userInfo &&
      userInfo.roleId &&
      userInfo.roleId !== USER_ROLE.DOCTOR &&
      userInfo.roleId !== USER_ROLE.ADMIN &&
      userInfo.roleId !== USER_ROLE.USER
    ) {
      setRole("");
    }
  }, []);

  useEffect(() => {
    setUserInfoState(userInfo);
    let imageBase64 = "";
    if (userInfo && userInfo.image) {
      imageBase64 = new Buffer(userInfo.image, "base64").toString("binary");
      setImageBase64State(imageBase64);
    }

    //name
    let nameCopy = "";
    if (userInfo && userInfo.lastName && userInfo.firstName) {
      nameCopy = `${userInfo.lastName} ${userInfo.firstName}`;
      setName(nameCopy);
    }
    if (userInfo && userInfo.lastName && userInfo.firstName === null) {
      nameCopy = `${userInfo.lastName}`;
      setName(nameCopy);
    }
    if (userInfo && userInfo.lastName === null && userInfo.firstName) {
      nameCopy = `${userInfo.firstName}`;
      setName(nameCopy);
    }

    if (userInfo && userInfo.roleId && userInfo.roleId === USER_ROLE.ADMIN) {
      setRole("ADMIN");
    }
    if (userInfo && userInfo.roleId && userInfo.roleId === USER_ROLE.DOCTOR) {
      setRole("DOCTOR");
    }
    if (userInfo && userInfo.roleId && userInfo.roleId === USER_ROLE.USER) {
      setRole("USER");
    }
    if (
      userInfo &&
      userInfo.roleId &&
      userInfo.roleId !== USER_ROLE.DOCTOR &&
      userInfo.roleId !== USER_ROLE.ADMIN &&
      userInfo.roleId !== USER_ROLE.USER
    ) {
      setRole("");
    }
  }, [userInfo]);

  useEffect(() => {
    if (isOpenSidebar) {
      onCloseSidebar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const renderContent = (
    <Scrollbar
      className="sidebar-enhanced"
      sx={{
        height: 1,
        "& .simplebar-content": {
          height: 1,
          display: "flex",
          flexDirection: "column",
          zIndex: 1200,
        },
      }}
    >
      <Box className="logo-section" sx={{ 
        px: 2.5, 
        py: 3, 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between" 
      }}>
        <Box sx={{ transform: "scale(1.3)", transformOrigin: "left center" }}>
          <Logo />
        </Box>
        <LanguagePopover />
      </Box>

      <Box sx={{ mb: 5, mx: 2.5 }}>
        <Link underline="none" component={RouterLink} to="#">
          <AccountStyle>
            <Avatar
              src={imageBase64State ? imageBase64State : account.photoURL}
              alt="photoURL"
              sx={{
                width: 48,
                height: 48,
                border: "3px solid rgba(255, 255, 255, 0.3)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
                position: "relative",
                zIndex: 1,
              }}
            />
            <Box sx={{ ml: 2, position: "relative", zIndex: 1 }}>
              <Typography variant="subtitle2" sx={{ 
                color: "#ffffff", 
                fontWeight: "700",
                fontSize: "1rem",
                textShadow: "0 1px 2px rgba(0,0,0,0.1)"
              }}>
                {name}
              </Typography>
              <Typography variant="body2" sx={{ 
                color: "rgba(255, 255, 255, 0.9)", 
                fontWeight: "500",
                fontSize: "0.85rem",
                textShadow: "0 1px 2px rgba(0,0,0,0.1)"
              }}>
                {role && language === "en" && role === "ADMIN" ? "👑 ADMIN" : ""}
                {role && language === "en" && role === "DOCTOR" ? "🩺 DOCTOR" : ""}
                {role && language === "en" && role === "USER"
                  ? "✨ Receptionist"
                  : ""}

                {role && language === "vi" && role === "ADMIN"
                  ? "👑 QUẢN TRỊ VIÊN"
                  : ""}
                {role && language === "vi" && role === "DOCTOR" ? "🩺 BÁC SĨ" : ""}
                {role && language === "vi" && role === "USER" ? "✨ LỄ TÂN" : ""}
              </Typography>
            </Box>
          </AccountStyle>
        </Link>
      </Box>

      {/* sidebar admin */}
      {userInfoState &&
        userInfoState.roleId === USER_ROLE.ADMIN &&
        language == "vi" && <NavSection navConfig={sidebarConfigVi} />}
      {userInfoState &&
        userInfoState.roleId === USER_ROLE.ADMIN &&
        language == "en" && <NavSection navConfig={sidebarConfig} />}

      {/* sidebar doctor */}
      {userInfoState &&
        userInfoState.roleId === USER_ROLE.DOCTOR &&
        language == "vi" && <NavSection navConfig={SidebarConfigDoctorVi} />}
      {userInfoState &&
        userInfoState.roleId === USER_ROLE.DOCTOR &&
        language == "en" && <NavSection navConfig={sidebarConfigDoctor} />}
      {/* sidebar user */}
      {userInfoState &&
        userInfoState.roleId === USER_ROLE.USER &&
        language === "vi" && <NavSection navConfig={SidebarConfigUserVi} />}
      {userInfoState &&
        userInfoState.roleId === USER_ROLE.USER &&
        language === "en" && <NavSection navConfig={SidebarConfigUser} />}

      <Box sx={{ flexGrow: 1 }} />
    </Scrollbar>
  );

  return (
    <RootStyle>
      {!isDesktop && (
        <Drawer
          open={isOpenSidebar}
          onClose={onCloseSidebar}
          PaperProps={{
            sx: { width: DRAWER_WIDTH, zIndex: 999 },
          }}
        >
          {renderContent}
        </Drawer>
      )}

      {isDesktop && (
        <Drawer
          open
          variant="persistent"
          PaperProps={{
            sx: {
              width: DRAWER_WIDTH,
              background: "linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%)",
              borderRight: "1px solid #e9ecef",
              zIndex: 999,
              boxShadow: "2px 0 15px rgba(0, 0, 0, 0.08)",
            },
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </RootStyle>
  );
}
