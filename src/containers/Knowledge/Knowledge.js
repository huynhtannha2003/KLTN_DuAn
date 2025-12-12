import React, { Component } from "react";
import { connect } from "react-redux";
import Slider from "react-slick";
import HomeHeader from "../HomePage/HomeHeader";
import HomeFooter from "../HomePage/HomeFooter";

// Import icons
import {
  FaTooth,
  FaInfoCircle,
  FaQuestionCircle,
  FaVideo,
  FaHandsHelping,
} from "react-icons/fa";

class Knowledge extends Component {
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
      background: "linear-gradient(45deg, #4caf50, #8bc34a)",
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
      background: "linear-gradient(45deg, #4caf50, #8bc34a)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    };

    const paragraphStyle = {
      fontSize: "1.1rem",
      lineHeight: "1.8",
      color: "#2c3e50",
      fontWeight: "400",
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

    const faqListStyle = {
      listStyleType: "decimal",
      marginLeft: "20px",
    };

    const faqItemStyle = {
      fontSize: "1.1rem",
      color: "#2c3e50",
      marginBottom: "20px",
      fontWeight: "500",
      padding: "16px 20px",
      background: "linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)",
      borderRadius: "8px",
      border: "1px solid #e8eaed",
    };

    const sliderStyle = {
      maxWidth: "800px",
      borderRadius: "10px",
      margin: "20px auto 0",
    };

    const imageStyleSlider = {
      width: "100%",
      borderRadius: "12px",
      boxShadow: "0 8px 25px rgba(0, 0, 0, 0.12)",
      border: "1px solid #e8eaed",
      transition: "all 0.3s ease",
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
          {/* Chăm Sóc Răng Miệng */}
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
              <FaTooth style={iconStyle} />
              Chăm Sóc Răng Miệng
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '140px',
                height: '4px',
                background: 'linear-gradient(45deg, #4caf50, #8bc34a)',
                borderRadius: '2px'
              }}></div>
            </div>
            <p style={paragraphStyle}>
              Chăm sóc răng miệng là yếu tố quan trọng để duy trì sức khỏe tổng thể.
              Vệ sinh răng miệng đúng cách giúp ngăn ngừa sâu răng, viêm nướu và nhiều bệnh lý khác.
              Hãy đánh răng ít nhất 2 lần mỗi ngày, sử dụng chỉ nha khoa và khám nha định kỳ để bảo vệ nụ cười của bạn.
            </p>
            <Slider style={sliderStyle} {...sliderSettings}>
              <div>
                <img
                  style={imageStyleSlider}
                  src="https://vinmec-prod.s3.amazonaws.com/images/20211112_134525_867269_sai-lam-khi-danh-ra.max-1800x1800.jpg"
                  alt="Chải răng đúng cách"
                />
              </div>
              <div>
                <img
                  style={imageStyleSlider}
                  src="https://watermark.lovepik.com/photo/20211209/large/lovepik-the-doctor-examines-the-little-girl-for-tooth-picture_501719429.jpg"
                  alt="Chăm sóc răng miệng"
                />
              </div>
            </Slider>
          </div>

          {/* Các Phương Pháp Điều Trị */}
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
              <FaInfoCircle style={iconStyle} />
              Các Phương Pháp Điều Trị Nha Khoa
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '220px',
                height: '4px',
                background: 'linear-gradient(45deg, #4caf50, #8bc34a)',
                borderRadius: '2px'
              }}></div>
            </div>
            <ul style={faqListStyle}>
              <li style={faqItemStyle}>Trồng răng Implant</li>
              <li style={faqItemStyle}>Niềng răng thẩm mỹ</li>
              <li style={faqItemStyle}>Điều trị sâu răng và bệnh lý nướu</li>
              <li style={faqItemStyle}>Chữa tủy răng và các vấn đề liên quan</li>
              <li style={faqItemStyle}>Tẩy trắng răng an toàn</li>
            </ul>
            <Slider style={sliderStyle} {...sliderSettings}>
              <div>
                <img
                  style={imageStyleSlider}
                  src="https://nhakhoavananh.vn/wp-content/uploads/2021/12/yeu-to.jpg"
                  alt="Trồng răng Implant"
                />
              </div>
              <div>
                <img
                  style={imageStyleSlider}
                  src="https://nhakhoaparis.vn/wp-content/uploads/2023/02/hinh-anh-trong-rang-implant.jpg"
                  alt="Niềng răng thẩm mỹ"
                />
              </div>
            </Slider>
          </div>

          {/* Video Hướng Dẫn */}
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
              Video Hướng Dẫn
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '120px',
                height: '4px',
                background: 'linear-gradient(45deg, #4caf50, #8bc34a)',
                borderRadius: '2px'
              }}></div>
            </div>
            <div style={videoContainerStyle}>
              <iframe
                style={videoStyle}
                src="https://www.youtube.com/embed/nf5l4LwFugo"
                title="Video Hướng Dẫn Chăm Sóc Răng Miệng"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>

          {/* Câu Hỏi Thường Gặp */}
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
              <FaQuestionCircle style={iconStyle} />
              Câu Hỏi Thường Gặp
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '140px',
                height: '4px',
                background: 'linear-gradient(45deg, #4caf50, #8bc34a)',
                borderRadius: '2px'
              }}></div>
            </div>
            <ul style={faqListStyle}>
              <li style={faqItemStyle}>
                <strong>Làm thế nào để giữ răng luôn trắng sáng?</strong>
                <p style={paragraphStyle}>
                  Bạn nên đánh răng 2 lần/ngày, hạn chế cà phê, trà và thuốc lá, kết hợp tẩy trắng răng an toàn tại nha khoa khi cần.
                </p>
              </li>
              <li style={faqItemStyle}>
                <strong>Khi nào nên lấy cao răng?</strong>
                <p style={paragraphStyle}>
                  Trung bình 6 tháng/lần, lấy cao răng giúp loại bỏ mảng bám cứng, phòng ngừa viêm nướu và hôi miệng.
                </p>
              </li>
              <li style={faqItemStyle}>
                <strong>Trẻ em bao nhiêu tuổi thì nên khám răng lần đầu?</strong>
                <p style={paragraphStyle}>
                  Trẻ nên được đưa đi khám răng lần đầu tiên từ 1 tuổi hoặc ngay khi mọc chiếc răng sữa đầu tiên để theo dõi và phòng ngừa sớm.
                </p>
              </li>
            </ul>
          </div>


          {/* Hình Ảnh Quy Trình */}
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
              <FaHandsHelping style={iconStyle} />
              Hình Ảnh Quy Trình Điều Trị
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '48px',
                width: '200px',
                height: '4px',
                background: 'linear-gradient(45deg, #4caf50, #8bc34a)',
                borderRadius: '2px'
              }}></div>
            </div>
            <Slider style={sliderStyle} {...sliderSettings}>
              <div>
                <img
                  style={imageStyleSlider}
                  src="https://nhakhoaador.com/wp-content/uploads/2022/08/quy-trinh-trong-rang-implant-01-1024x709.jpg"
                  alt="Quy Trình Trồng Răng Implant"
                />
              </div>
              <div>
                <img
                  style={imageStyleSlider}
                  src="https://bacsiducniengrang.com/wp-content/uploads/2021/06/quy-trinh-nieng-rang-tai-nha-khoa-thuy-duc.jpg"
                  alt="Quy Trình Niềng Răng"
                />
              </div>
            </Slider>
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

export default connect(mapStateToProps)(Knowledge);
