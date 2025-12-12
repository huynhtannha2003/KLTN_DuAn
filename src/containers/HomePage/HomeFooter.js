import React, { Component } from "react";
import { connect } from "react-redux";

class HomeFooter extends Component {
  render() {
    const footerStyles = {
      backgroundColor: "#2c3e50", // nền đậm sang trọng hơn
      color: "white",
      padding: "50px 0 0",
      fontFamily: "Arial, sans-serif",
      marginTop: "80px",
    };

    const containerStyles = {
      display: "flex",
      justifyContent: "space-between",
      padding: "0 60px",
      flexWrap: "wrap",
      gap: "40px",
    };

    const sectionStyles = {
      flex: 1,
      minWidth: "220px",
    };

    const sectionHeadingStyles = {
      fontSize: "18px",
      fontWeight: "bold",
      marginBottom: "15px",
      textTransform: "uppercase",
      position: "relative",
    };

    const underlineStyles = {
      content: "''",
      display: "block",
      width: "40px",
      height: "3px",
      backgroundColor: "#f1c40f",
      marginTop: "6px",
    };

    const listStyles = {
      listStyleType: "none",
      padding: 0,
    };

    const listItemStyles = {
      margin: "10px 0",
      fontSize: "15px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    };

    const linkStyles = {
      textDecoration: "none",
      color: "white",
      transition: "color 0.3s ease",
    };

    const linkHover = {
      color: "#f1c40f",
    };

    const socialContainer = {
      display: "flex",
      gap: "15px",
      marginTop: "10px",
    };

    const socialIcon = {
      fontSize: "18px",
      color: "white",
      transition: "color 0.3s ease",
      cursor: "pointer",
    };

    const inputStyles = {
      width: "80%",
      padding: "10px",
      fontSize: "15px",
      marginBottom: "10px",
      borderRadius: "5px",
      border: "none",
    };

    const buttonStyles = {
      padding: "10px 20px",
      backgroundColor: "#f1c40f",
      border: "none",
      color: "#2c3e50",
      fontWeight: "bold",
      cursor: "pointer",
      borderRadius: "5px",
      transition: "background 0.3s ease",
    };

    const bottomStyles = {
      backgroundColor: "#1a252f",
      padding: "12px 0",
      textAlign: "center",
      marginTop: "40px",
    };

    const bottomTextStyles = {
      margin: 0,
      fontSize: "14px",
      color: "#ddd",
    };

    return (
      <footer style={footerStyles}>
        <div style={containerStyles}>
          {/* Thông tin liên hệ */}
          <div style={sectionStyles}>
            <h4 style={sectionHeadingStyles}>Thông tin liên hệ</h4>
            <div style={underlineStyles}></div>
            <ul style={listStyles}>
              <li style={listItemStyles}>
                <i className="fas fa-map-marker-alt"></i>
                Số 12 Nguyễn Văn Bảo, Gò Vấp, TP.HCM
              </li>
              <li style={listItemStyles}>
                <i className="fas fa-phone"></i>
                <a href="tel:+0706644329" style={linkStyles}>
                  (0706) 664 329
                </a>
              </li>
              <li style={listItemStyles}>
                <i className="fas fa-envelope"></i>
                <a
                  href="mailto:huynhtannha2003@gmail.com"
                  style={linkStyles}
                >
                  huynhtannha2003@gmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Giờ làm việc */}
          <div style={sectionStyles}>
            <h4 style={sectionHeadingStyles}>Giờ làm việc</h4>
            <div style={underlineStyles}></div>
            <ul style={listStyles}>
              <li style={listItemStyles}>Từ thứ 2 đến thứ 7</li>
              <li style={listItemStyles}>Buổi sáng: 7:00 - 12:00</li>
              <li style={listItemStyles}>Buổi chiều: 13:30 - 17:00</li>
            </ul>
          </div>

          {/* Social */}
          <div style={sectionStyles}>
            <h4 style={sectionHeadingStyles}>Theo dõi chúng tôi</h4>
            <div style={underlineStyles}></div>
            <div style={socialContainer}>
              <a
                href="https://www.facebook.com/profile.php?id=61581415480033"
                style={socialIcon}
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href="https://www.instagram.com/hah_ahaha6360/"
                style={socialIcon}
              >
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" style={socialIcon}>
                <i className="fab fa-youtube"></i>
              </a>
            </div>
          </div>

          {/* Đăng ký */}
          <div style={sectionStyles}>
            <h4 style={sectionHeadingStyles}>Đăng ký bản tin</h4>
            <div style={underlineStyles}></div>
            <input
              type="email"
              placeholder="Nhập email của bạn"
              style={inputStyles}
            />
            <br />
            <button style={buttonStyles}>Đăng ký</button>
          </div>
        </div>

        {/* Phần cuối */}
        <div style={bottomStyles}>
          <p style={bottomTextStyles}>
            &copy; 2025 Nha Khoa Hoàng Bình – Tất cả quyền lợi được bảo đảm
          </p>
        </div>
      </footer>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    isLoggedIn: state.user.isLoggedIn,
    language: state.app.language,
  };
};

export default connect(mapStateToProps)(HomeFooter);
