import React, { Component } from "react";
import { connect } from "react-redux";
import "./HomeHeader.scss";
import { FormattedMessage } from "react-intl";
import { LANGUAGES } from "../../utils";

import { changeLanguageApp } from "../../store/actions/appActions";
import { withRouter } from "react-router";

import MenuHomeHeader from "./MenuHomeHeader";
import BookingModal from "./BookingModal";
import { emitter } from "../../utils/emitter";
import { Alert } from "reactstrap";

class HomeHeader extends Component {
  constructor() {
    super();

    this.state = {
      isOpenModalBooking: false, // Thêm trạng thái mở modal
    };
  }

  changeLanguage = (language) => {
    this.props.changeLanguageAppRedux(language);
    //fire redux event: action
  };

  returnToHome = () => {
    if (this.props.history) {
      this.props.history.push(`/home`);
    }
  };

  toggleBookingModal = () => {
    this.setState((prevState) => ({
      isOpenModalBooking: !prevState.isOpenModalBooking,
    }));
  };

  handleOpenManage = () => {
    const { userInfo } = this.props;
    if (!userInfo || !userInfo.roleId) return;
    const role = userInfo.roleId;
    let path = "/home";
    if (role === "R1") path = "/admin-dashboard/app";
    else if (role === "R2") path = "/admin-dashboard/doctor";
    else if (role === "R4") path = "/admin-dashboard/receptionist";

    if (this.props.history) this.props.history.push(path);
  };

  handleNavigation = (path) => {
    if (this.props.history) {
      this.props.history.push(path);
    }
  };

  getCurrentPath = () => {
    return this.props.location ? this.props.location.pathname : '/home';
  };

  render() {
    let language = this.props.language;

    return (
      <>
        <div className="home-header-container">
          <div className="home-header-content">
            <div className="left-content">
              <div
                className="header-logo"
                onClick={() => {
                  this.returnToHome();
                }}
              ></div>
            </div>
            <div
              style={{
                width: "100%",
              }}
            >
              <div
                style={{
                  maxWidth: "1200px",
                  margin: "0 auto",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 20px",
                }}
              >
                <div>
                    <div
                      onClick={this.returnToHome}
                      className="header-logo"
                    ></div>
                </div>
                <div className="center-content">
                  {/* Menu Items */}
                  <div
                    onClick={() => this.handleNavigation("/home")}
                    className={`menu-item ${this.getCurrentPath() === '/home' || this.getCurrentPath() === '/' ? 'active' : ''}`}
                  >
                    <FormattedMessage
                      id="homeheader.trangchu"
                      defaultMessage="Trang chủ"
                    />
                  </div>
                  <div
                    onClick={() => this.handleNavigation("/gioi-thieu")}
                    className={`menu-item ${this.getCurrentPath() === '/gioi-thieu' ? 'active' : ''}`}
                  >
                    <FormattedMessage
                      id="homeheader.gioithieu"
                      defaultMessage="Giới thiệu"
                    />
                  </div>
                  <div
                    onClick={() => this.handleNavigation("/dich-vu")}
                    className={`menu-item ${this.getCurrentPath() === '/dich-vu' ? 'active' : ''}`}
                  >
                    <FormattedMessage
                      id="homeheader.dichvu"
                      defaultMessage="Dịch vụ"
                    />
                  </div>
                  <div
                    onClick={() => this.handleNavigation("/kien-thuc")}
                    className={`menu-item ${this.getCurrentPath() === '/kien-thuc' ? 'active' : ''}`}
                  >
                    <FormattedMessage
                      id="homeheader.kienthuc"
                      defaultMessage="Kiến thức"
                    />
                  </div>
                  <div
                    onClick={() => this.handleNavigation("/lien-he")}
                    className={`menu-item ${this.getCurrentPath() === '/lien-he' ? 'active' : ''}`}
                  >
                    <FormattedMessage
                      id="homeheader.lienhe"
                      defaultMessage="Liên hệ"
                    />
                  </div>
                </div>
                <div className="right-content">
                  <div
                    onClick={() => this.changeLanguage(LANGUAGES.VI)}
                    className={`language-switch ${language === LANGUAGES.VI ? 'active' : ''}`}
                  >
                    VN
                  </div>
                  <div
                    onClick={() => this.changeLanguage(LANGUAGES.EN)}
                    className={`language-switch ${language === LANGUAGES.EN ? 'active' : ''}`}
                  >
                    EN
                  </div>

                  {/* Link FaceBook */}
                  <a
                    href="https://www.facebook.com/profile.php?id=61581415480033"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="FaceBook-btn"
                  >
                    <i className="fab fa-facebook-f"></i>
                    <span>Facebook</span>
                  </a>

                  {this.props.userInfo && (this.props.userInfo.roleId === 'R1' || this.props.userInfo.roleId === 'R2' || this.props.userInfo.roleId === 'R4') && (
                    <button
                      onClick={this.handleOpenManage}
                      className="book-appointment-header btn-manage-visible"
                      title="Quản lý"
                      aria-label="Quản lý"
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <i className="fas fa-th-large"></i>
                      <span>Quản lý</span>
                    </button>
                  )}

                  <button
                    onClick={this.toggleBookingModal}
                    className="book-appointment-header"
                  >
                    <i className="fas fa-calendar-alt"></i>
                    <span>Đặt lịch</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="right-content">

            <div className="menu-home-header">
                <MenuHomeHeader />
              </div>
            </div>
          </div>
        </div>
        {this.state.isOpenModalBooking && (
          <BookingModal
            isOpenModal={this.state.isOpenModalBooking}
            toggleModal={this.toggleBookingModal}
          />
        )}
        {this.props.isShowBanner === true && (
          <div className="home-header-banner">
            <div className="content-up position-relative">
              <div
                className="position-absolute"
                style={{
                  bottom: "20%",
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              >
                <div className="title1">
                  <FormattedMessage id="banner.title1" />
                </div>
                <div className="title2">
                  <FormattedMessage id="banner.title2" />
                </div>
                <div className="search-and-book">
                  <div className="search">
                    <i className="fas fa-search"></i>
                    <input type="text" placeholder="Tìm nha sĩ" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    isLoggedIn: state.user.isLoggedIn,
    userInfo: state.user.userInfo,
    language: state.app.language,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    changeLanguageAppRedux: (language) => dispatch(changeLanguageApp(language)),
  };
};

export default withRouter(
  connect(mapStateToProps, mapDispatchToProps)(HomeHeader)
);
