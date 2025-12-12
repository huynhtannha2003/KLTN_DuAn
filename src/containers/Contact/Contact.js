import React, { Component } from "react";
import { connect } from "react-redux";
import HomeHeader from "../HomePage/HomeHeader";
import HomeFooter from "../HomePage/HomeFooter";

// Importing icons
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaFacebook,
  FaInstagram,
} from "react-icons/fa";

class Contact extends Component {
  constructor(props) {
    super(props);
    this.state = {
      name: "",
      email: "",
      message: "",
      isFormSubmitted: false,
    };
  }

  handleInputChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  handleFormSubmit = (e) => {
    e.preventDefault();
    const { name, email, message } = this.state;

    if (!name || !email || !message) {
      alert("Vui lòng điền đầy đủ thông tin.");
      return;
    }

    this.setState({ isFormSubmitted: true });
    alert("Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất.");
  };

  render() {
    // Style giống About.jsx
    const containerStyle = {
      padding: "60px 20px",
      fontFamily: "Arial, sans-serif",
      color: "#333",
      maxWidth: "1200px",
      margin: "0 auto",
      background: "linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)",
      minHeight: "100vh",
    };

    const sectionStyle = {
      marginBottom: "40px",
      padding: "40px",
      background: "white",
      borderRadius: "16px",
      boxShadow: "0 8px 25px rgba(0, 0, 0, 0.08)",
      border: "1px solid #e8eaed",
      transition: "all 0.3s ease",
    };

    const titleStyle = {
      fontSize: "2.2rem",
      background: "linear-gradient(45deg, #ff9800, #f57c00)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      fontWeight: "700",
      marginBottom: "24px",
      display: "flex",
      alignItems: "center",
      textTransform: "uppercase",
      position: "relative",
    };

    const iconStyle = {
      marginRight: "16px",
      fontSize: "32px",
      background: "linear-gradient(45deg, #ff9800, #f57c00)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    };

    const infoItemStyle = {
      fontSize: "1.1rem",
      marginBottom: "16px",
      display: "flex",
      alignItems: "center",
      color: "#2c3e50",
      fontWeight: "500",
      padding: "12px 16px",
      background: "linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)",
      borderRadius: "8px",
      border: "1px solid #e8eaed",
    };

    const formStyle = {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      marginTop: "20px",
    };

    const inputStyle = {
      padding: "14px 16px",
      fontSize: "1rem",
      border: "2px solid #e8eaed",
      borderRadius: "8px",
      outline: "none",
      transition: "all 0.3s ease",
      fontWeight: "500",
    };

    const buttonStyle = {
      padding: "14px 28px",
      fontSize: "1rem",
      background: "linear-gradient(45deg, #ff9800, #f57c00)",
      border: "none",
      borderRadius: "8px",
      color: "#fff",
      cursor: "pointer",
      fontWeight: "600",
      textTransform: "uppercase",
      transition: "all 0.3s ease",
      boxShadow: "0 4px 15px rgba(255, 152, 0, 0.3)",
    };

    const socialStyle = {
      display: "flex",
      gap: "20px",
      marginTop: "20px",
    };

    return (
      <>
        <HomeHeader isShowBanner={false} />

        <div style={containerStyle}>
          {/* Map Section */}
          <div 
            style={sectionStyle}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-4px)';
              e.target.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
            }}
          >
            <div style={titleStyle}>
              <FaMapMarkerAlt style={iconStyle} />
              Địa Chỉ
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '60px',
                height: '4px',
                background: 'linear-gradient(45deg, #ff9800, #f57c00)',
                borderRadius: '2px'
              }}></div>
            </div>
            <div style={{ borderRadius: "12px", overflow: "hidden" }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.647269050029!2d106.6865077!3d10.8221472!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3174deb3ef536f31%3A0x8b7bb8b7c956157b!2sIndustrial%20University%20of%20Ho%20Chi%20Minh%20City!5e0!3m2!1svi!2s!4v1695800000000!5m2!1svi!2s"
                width="100%"
                height="450"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Map Location"
              />
            </div>
          </div>

          {/* Contact Info Section */}
          <div 
            style={sectionStyle}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-4px)';
              e.target.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
            }}
          >
            <div style={titleStyle}>
              <FaPhone style={iconStyle} />
              Thông Tin Liên Hệ
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '140px',
                height: '4px',
                background: 'linear-gradient(45deg, #ff9800, #f57c00)',
                borderRadius: '2px'
              }}></div>
            </div>
            <div>
              <p style={infoItemStyle}>
                <FaPhone style={{ ...iconStyle, fontSize: "20px" }} /> Điện thoại: +84 706 644 329
              </p>
              <p style={infoItemStyle}>
                <FaEnvelope style={{ ...iconStyle, fontSize: "20px" }} /> Email: huynhtannha2003.com
              </p>
              <p style={infoItemStyle}>
                <FaMapMarkerAlt style={{ ...iconStyle, fontSize: "20px" }} /> 14 Nguyễn Văn Bảo, P.4, Gò Vấp, TP.HCM
              </p>
              <p style={infoItemStyle}>
                <FaClock style={{ ...iconStyle, fontSize: "20px" }} /> Thứ 2 - Thứ 7, 8:00 AM - 5:00 PM
              </p>
            </div>
          </div>

          {/* Contact Form Section */}
          <div 
            style={sectionStyle}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-4px)';
              e.target.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
            }}
          >
            <div style={titleStyle}>
              <FaEnvelope style={iconStyle} />
              Liên Hệ Với Chúng Tôi
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '160px',
                height: '4px',
                background: 'linear-gradient(45deg, #ff9800, #f57c00)',
                borderRadius: '2px'
              }}></div>
            </div>
            <form style={formStyle} onSubmit={this.handleFormSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Họ và tên"
                style={inputStyle}
                value={this.state.name}
                onChange={this.handleInputChange}
                onFocus={(e) => {
                  e.target.style.borderColor = '#ff9800';
                  e.target.style.boxShadow = '0 0 0 2px rgba(255, 152, 0, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e8eaed';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                style={inputStyle}
                value={this.state.email}
                onChange={this.handleInputChange}
                onFocus={(e) => {
                  e.target.style.borderColor = '#ff9800';
                  e.target.style.boxShadow = '0 0 0 2px rgba(255, 152, 0, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e8eaed';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <textarea
                name="message"
                placeholder="Lời nhắn"
                style={{ ...inputStyle, height: "120px", resize: "vertical" }}
                value={this.state.message}
                onChange={this.handleInputChange}
                onFocus={(e) => {
                  e.target.style.borderColor = '#ff9800';
                  e.target.style.boxShadow = '0 0 0 2px rgba(255, 152, 0, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e8eaed';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button 
                type="submit" 
                style={buttonStyle}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(255, 152, 0, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(255, 152, 0, 0.3)';
                }}
              >
                Gửi
              </button>
            </form>
          </div>

          {/* Social Media Links */}
          <div 
            style={sectionStyle}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-4px)';
              e.target.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
            }}
          >
            <div style={titleStyle}>
              <FaFacebook style={iconStyle} />
              Mạng Xã Hội
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '100px',
                height: '4px',
                background: 'linear-gradient(45deg, #ff9800, #f57c00)',
                borderRadius: '2px'
              }}></div>
            </div>
            <div style={socialStyle}>
              <a
                href="https://www.facebook.com/profile.php?id=61581415480033"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaFacebook style={{ fontSize: "28px", color: "#555" }} />
              </a>
              <a
                href="https://www.instagram.com/hah_ahaha6360/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaInstagram style={{ fontSize: "28px", color: "#555" }} />
              </a>
            </div>
          </div>
        </div>

        <HomeFooter />
      </>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    isLoggedIn: state.user.isLoggedIn,
    userInfo: state.user.userInfo,
  };
};

export default connect(mapStateToProps)(Contact);
