import React, { Component } from "react";
import { connect } from "react-redux";
import HomeHeader from "./HomeHeader";
import DentalSlider from "./DentalSlider";
import Specialty from "./Section/Specialty";
import Services from "./Section/Services";
import MedicalFacility from "./Section/MedicalFacility";
import OutStandingDoctor from "./Section/OutStandingDoctor";
import HandBook from "./Section/HandBook";
import About from "./Section/About";
import HomeFooter from "./HomeFooter";
import Chatbot from "../../components/Chatbot/Chatbot";

import "./HomePage.scss";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

class HomePage extends Component {
  render() {
    console.log("this.props.userInfo", this.props.userInfo);
    let settings = {
      dots: false,
      infinite: false,
      speed: 500,
      slidesToShow: 4,
      slidesToScroll: 1,
    };
    return (
      <div>
        <HomeHeader isShowBanner={false} />
        <DentalSlider />
        <Services />
        <Specialty settings={settings} />
        {/* <MedicalFacility settings={settings} /> */}
        <OutStandingDoctor settings={settings} />
        {/* <HandBook settings={settings} /> */}
        <About />
        <HomeFooter />

        {/* Chatbot - chỉ hiển thị cho user đã đăng nhập */}
        <Chatbot />
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    isLoggedIn: state.user.isLoggedIn,
    userInfo: state.user.userInfo,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {};
};

export default connect(mapStateToProps, mapDispatchToProps)(HomePage);
