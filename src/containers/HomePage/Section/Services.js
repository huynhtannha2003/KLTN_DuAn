import React from "react";
import { connect } from "react-redux";
import "./Services.scss";

// Section removed per user request.
// TODO: restore original markup from git history if needed.
const Services = () => {
  return null;
};

const mapStateToProps = (state) => {
  return {
    isLoggedIn: state.user.isLoggedIn,
    language: state.app.language,
  };
};

export default connect(mapStateToProps)(Services);
