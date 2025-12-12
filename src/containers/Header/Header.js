import React, { Component } from "react";
import { connect } from "react-redux";
import { push } from "connected-react-router";

import * as actions from "../../store/actions";
import Navigator from "../../components/Navigator";
import { adminMenu, doctorMenu, userMenu } from "./menuApp";
import "./Header.scss";

import { LANGUAGES, USER_ROLE } from "../../utils";
import { FormattedMessage } from "react-intl";

import _ from "lodash";

class Header extends Component {
  constructor(props) {
    super(props);
    this.state = {
      menuApp: [],
    };
  }
  handleChangeLanguage = (language) => {
    this.props.changeLanguageAppRedux(language);
  };

  componentDidMount() {
    let { userInfo } = this.props;
    let menu = [];
    if (userInfo && !_.isEmpty(userInfo)) {
      let role = userInfo.roleId;
      if (role === USER_ROLE.ADMIN) {
        menu = adminMenu;
      }
      if (role === USER_ROLE.DOCTOR) {
        menu = doctorMenu;
      }
      if (role === USER_ROLE.USER) {
        menu = userMenu;
      }
    }
    this.setState({
      menuApp: menu,
    });
  }

  handleLogout = ()=>{
    // use connected-react-router push to navigate reliably
    if (this.props.navigateTo) this.props.navigateTo("/login");
  }

  handleOpenManage = () => {
    const { userInfo } = this.props;
    if (!userInfo || !userInfo.roleId) return;
    const role = userInfo.roleId;
    let path = "/admin-dashboard";
    if (role === "R1") path = "/admin-dashboard/app"; // admin
    else if (role === "R2") path = "/admin-dashboard/doctor"; // doctor
    else if (role === "R4") path = "/admin-dashboard/receptionist"; // receptionist

    this.props.navigateTo(path);
  }

  render() {
    const { language, userInfo } = this.props;

    return (
      <div className="header-container">
        {/* thanh navigator */}
        <div className="header-tabs-container">
          <Navigator menus={this.state.menuApp} />
        </div>

        <div className="languages">
          <span className="welcome">
            <FormattedMessage id="homeheader.welcome" />
            {userInfo && userInfo.firstName ? userInfo.firstName : " "} !
          </span>
          <span
            className={
              language === LANGUAGES.VI ? "language-vi active" : "language-vi"
            }
            onClick={() => this.handleChangeLanguage(LANGUAGES.VI)}
          >
            VN
          </span>
          <span
            className={
              language === LANGUAGES.EN ? "language-en active" : "language-en"
            }
            onClick={() => this.handleChangeLanguage(LANGUAGES.EN)}
          >
            EN
          </span>
          <div
            className="btn btn-logout"
            onClick={()=> this.handleLogout()}
            title="Log out"
          >
            <i className="fas fa-sign-out-alt"></i>
          </div>
          {userInfo && userInfo.roleId && (userInfo.roleId === 'R1' || userInfo.roleId === 'R2' || userInfo.roleId === 'R4') && (
            <button
              className="btn-manage-visible"
              onClick={this.handleOpenManage}
              title="Quản lý"
              aria-label="Quản lý"
            >
              <i className="fas fa-th-large" style={{ marginRight: 8 }}></i>
              <span>Quản lý</span>
            </button>
          )}
        </div>

        {/* nút logout */}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    isLoggedIn: state.user.isLoggedIn,
    language: state.app.language,
    userInfo: state.user.userInfo,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    changeLanguageAppRedux: (language) =>
      dispatch(actions.changeLanguageApp(language)),
    navigateTo: (path) => dispatch(push(path)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(Header);
