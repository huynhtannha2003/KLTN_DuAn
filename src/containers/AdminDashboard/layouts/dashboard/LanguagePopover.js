import { useRef, useState } from "react";
// material
import { alpha } from "@mui/material/styles";
import {
  Box,
  MenuItem,
  ListItemIcon,
  ListItemText,
  IconButton,
} from "@mui/material";
// components
import MenuPopover from "../../components/MenuPopover";
// ----------------------------------------------------------------------

import  * as actions from "../../../../store/actions";
import { useDispatch, useSelector } from "react-redux";

const LANGS = [
  {
    value: "us",
    label: "English",
    icon: "/static/icons/ic_flag_us.svg",
    language:"en"
  },
  {
    value: "vn",
    label: "VietNam",
    icon: "/static/icons/ic_flag_vn.svg",
    language:"vi"
  },
  // {
  //   value: 'de',
  //   label: 'German',
  //   icon: '/static/icons/ic_flag_de.svg'
  // },
  // {
  //   value: 'fr',
  //   label: 'French',
  //   icon: '/static/icons/ic_flag_fr.svg'
  // }
];

// ----------------------------------------------------------------------

export default function LanguagePopover() {
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);

  const dispatch = useDispatch();

  const { isLoggedIn, userInfo, language } = useSelector((state) => ({
    isLoggedIn: state.user.isLoggedIn,
    userInfo: state.user.userInfo,
    language: state.app.language,
  }));

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const changeLanguage = (language) => {
    dispatch(actions.changeLanguageApp(language));
    handleClose();
  };

  const handleSetIconFlag =()=>{
    let found = LANGS.find(element => element.language == language)
    return found.icon ? found.icon : "/static/icons/ic_flag_us.svg"
  }

  return (
    <>
      <IconButton
        ref={anchorRef}
        onClick={handleOpen}
        sx={{
          padding: 0.5,
          width: 32,
          height: 32,
          borderRadius: 2,
          border: '1px solid rgba(116, 185, 255, 0.3)',
          transition: 'all 0.3s ease',
          backgroundColor: 'rgba(116, 185, 255, 0.1)',
          ...(open && {
            bgcolor: (theme) =>
              alpha(
                theme.palette.primary.main,
                theme.palette.action.focusOpacity
              ),
          }),
          '&:hover': {
            bgcolor: 'rgba(116, 185, 255, 0.2)',
            transform: 'scale(1.05)',
            borderColor: 'rgba(116, 185, 255, 0.5)',
          }
        }}
      >
        <img 
          src={handleSetIconFlag()} 
          alt={LANGS[0].label} 
          style={{ 
            width: '18px', 
            height: '13px', 
            borderRadius: '2px',
            objectFit: 'cover',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
          }} 
        />
      </IconButton>

      <MenuPopover
        open={open}
        onClose={handleClose}
        anchorEl={anchorRef.current}
      >
        <Box sx={{ py: 1 }}>
          {LANGS.map((option) => (
            <MenuItem
              key={option.value}
              selected={option.value === LANGS[0].value}
              onClick={()=>changeLanguage(option.language)}
              sx={{ py: 1, px: 2.5 }}
            >
              <ListItemIcon>
                <Box component="img" alt={option.label} src={option.icon} />
              </ListItemIcon>
              <ListItemText primaryTypographyProps={{ variant: "body2" }}>
                {option.label}
              </ListItemText>
            </MenuItem>
          ))}
        </Box>
      </MenuPopover>
    </>
  );
}
