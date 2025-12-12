import PropTypes from "prop-types";
import { Link as RouterLink } from "react-router-domv6";
// material
import { Box } from "@mui/material";
import { useHistory } from "react-router-dom";
import "./Logo.scss";

// ----------------------------------------------------------------------

Logo.propTypes = {
  sx: PropTypes.object,
};

export default function Logo({ sx }) {
  let history = useHistory();

  return (
    <div 
      className="pointer logo-avatar" 
      style={{ width: "140px", height: "90px" }} 
      onClick={() => history.push("/home")}
    >
      <div className="logo-glow"></div>
    </div>
  );
}
