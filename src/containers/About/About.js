import React, { Component } from "react";
import { connect } from "react-redux";
import Slider from "react-slick";
import HomeHeader from "../HomePage/HomeHeader";
import HomeFooter from "../HomePage/HomeFooter";

// Import icons
import { FaBuilding, FaVideo, FaHistory, FaCogs } from "react-icons/fa";

class About extends Component {
  render() {
    // Common styles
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
      background: "linear-gradient(45deg, #3f51b5, #9c27b0)",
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
      background: "linear-gradient(45deg, #3f51b5, #9c27b0)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    };

    const paragraphStyle = {
      fontSize: "1.1rem",
      lineHeight: "1.8",
      color: "#2c3e50",
      fontWeight: "400",
    };

    const textAndImageStyle = {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexDirection: "row",
      gap: "20px",
      flexWrap: "wrap",
    };

    const textStyle = {
      flex: 1,
      minWidth: "300px",
    };

    const sliderStyle = {
      flex: 1,
      minWidth: "300px",
      maxWidth: "600px",
    };

    const imageStyleSlider = {
      width: "100%",
      borderRadius: "12px",
      boxShadow: "0 8px 25px rgba(0, 0, 0, 0.12)",
      border: "1px solid #e8eaed",
      transition: "all 0.3s ease",
    };

    const videoContainerStyle = {
      textAlign: "center",
    };

    const videoStyle = {
      width: "100%",
      height: "500px",
      borderRadius: "16px",
      boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
      border: "2px solid #e8eaed",
    };

    // Slick carousel settings
    const sliderSettings = {
      dots: true,
      infinite: true,
      speed: 500,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      arrows: false,
    };

    return (
      <>
        <HomeHeader isShowBanner={false} />

        <div style={containerStyle}>
          {/* Về Chúng Tôi */}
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
              <FaBuilding style={iconStyle} />
              Về Chúng Tôi
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '80px',
                height: '4px',
                background: 'linear-gradient(45deg, #3f51b5, #9c27b0)',
                borderRadius: '2px'
              }}></div>
            </div>
            <div style={textAndImageStyle}>
              <div style={textStyle}>
                <p style={paragraphStyle}>
                  Nha Khoa Hoàng Bình tự hào là địa chỉ uy tín trong lĩnh vực chăm sóc và điều trị răng miệng tại TP.HCM.
                  Với đội ngũ bác sĩ giàu kinh nghiệm, trang thiết bị hiện đại và quy trình đạt chuẩn quốc tế,
                  chúng tôi mang đến dịch vụ nha khoa toàn diện từ trồng răng Implant, niềng răng, bọc răng sứ thẩm mỹ đến chăm sóc răng miệng tổng quát.
                  Luôn đặt chất lượng và sự hài lòng của khách hàng lên hàng đầu,
                  Nha Khoa Hoàng Bình cam kết mang lại nụ cười khỏe đẹp, tự tin và bền vững cho mọi khách hàng.
                </p>
              </div>
              <Slider style={sliderStyle} {...sliderSettings}>
                <div>
                  <img
                    style={imageStyleSlider}
                    src="https://nhakhoasaigon.vn/wp-content/uploads/2019/06/ghe-nha-k3-osstem.jpg"
                    alt="Modern Equipment"
                  />
                </div>
                <div>
                  <img
                    style={imageStyleSlider}
                    src="https://nhakhoadelia.vn/wp-content/uploads/2021/12/nha-khoa-delia-7-1710580406.jpg"
                    alt="Modern Equipment"
                  />
                </div>
              </Slider>
            </div>
          </div>

          {/* Video Giới Thiệu */}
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
              <FaVideo style={iconStyle} />
              Video Giới Thiệu
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '120px',
                height: '4px',
                background: 'linear-gradient(45deg, #3f51b5, #9c27b0)',
                borderRadius: '2px'
              }}></div>
            </div>
            <div style={videoContainerStyle}>
              <iframe
                style={videoStyle}
                src="https://www.youtube.com/embed/lPa5nZsYvNM"
                title="Video Giới Thiệu"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>

          {/* Lịch Sử Phát Triển */}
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
              <FaHistory style={iconStyle} />
              Lịch Sử Phát Triển
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '140px',
                height: '4px',
                background: 'linear-gradient(45deg, #3f51b5, #9c27b0)',
                borderRadius: '2px'
              }}></div>
            </div>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                borderLeft: "3px solid #e8eaed",
                paddingLeft: "20px",
              }}
            >
              {[
                "2009: Thành lập Nha Khoa Hoàng Bình.",
                "2012: Mở rộng dịch vụ và đầu tư trang thiết bị hiện đại.",
                "2015: Áp dụng công nghệ Implant tiên tiến.",
                "2020: Đạt mốc 10,000 khách hàng hài lòng.",
                "2023: Tiên phong trong ứng dụng AI và công nghệ số trong nha khoa.",
              ].map((item, index) => (
                <li
                  key={index}
                  style={{
                    position: "relative",
                    paddingLeft: "40px",
                    marginBottom: "20px",
                    fontSize: "1.1rem",
                    color: "#2c3e50",
                    fontWeight: "500",
                    padding: "16px 20px",
                    background: "linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)",
                    borderRadius: "8px",
                    border: "1px solid #e8eaed",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: "-32px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      background: "linear-gradient(45deg, #3f51b5, #9c27b0)",
                      boxShadow: "0 2px 8px rgba(63, 81, 181, 0.3)",
                    }}
                  ></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Cơ Sở Vật Chất */}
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
              <FaCogs style={iconStyle} />
              Cơ Sở Vật Chất Hiện Đại
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '180px',
                height: '4px',
                background: 'linear-gradient(45deg, #3f51b5, #9c27b0)',
                borderRadius: '2px'
              }}></div>
            </div>
            <div style={textAndImageStyle}>
              <div style={textStyle}>
                <p style={paragraphStyle}>
                 Nha Khoa Hoàng Bình được đầu tư hệ thống cơ sở vật chất khang trang cùng trang thiết bị tiên tiến bậc nhất, giúp tối ưu hiệu quả chẩn đoán và điều trị. Chúng tôi cam kết mang đến cho khách hàng trải nghiệm dịch vụ nha khoa an toàn, chính xác và đạt chuẩn quốc tế.”
                </p>
              </div>
              <Slider style={sliderStyle} {...sliderSettings}>
                <div>
                  <img
                    style={imageStyleSlider}
                    src="https://govi.vn/wp-content/uploads/2022/03/thiet-ke-phong-kham-nha-khoa-hien-dai-chuyen-nghiep.jpg"
                    alt="Modern Equipment"
                  />
                </div>
                <div>
                  <img
                    style={imageStyleSlider}
                    src="https://benhvienhiemmuonsaigon.vn/wp-content/uploads/2023/06/DSC00685.jpg"
                    alt="Modern Equipment"
                  />
                </div>
                <div>
                  <img
                    style={imageStyleSlider}
                    src="https://bedental.vn/wp-content/uploads/2022/11/thiet-bi-nha-khoa-1.jpg"
                    alt="Modern Equipment"
                  />
                </div>
              </Slider>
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

export default connect(mapStateToProps)(About);
