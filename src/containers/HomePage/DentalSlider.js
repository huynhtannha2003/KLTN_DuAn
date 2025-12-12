import React, { Component } from "react";
import { connect } from "react-redux";
import { FormattedMessage } from "react-intl";
import Slider from "react-slick";
import BookingModal from "./BookingModal";
import "./DentalSlider.scss";

class DentalSlider extends Component {
  constructor(props) {
    super(props);
    this.state = {
      currentSlide: 0,
      isOpenModalBooking: false
    };
  }

  handleBookingClick = () => {
    this.setState({
      isOpenModalBooking: true
    });
    
    // Add a subtle animation to indicate modal is opening
    const button = document.activeElement;
    if (button) {
      button.style.transform = 'scale(0.95)';
      setTimeout(() => {
        button.style.transform = '';
      }, 150);
    }
  };

  toggleBookingModal = () => {
    this.setState(prevState => ({
      isOpenModalBooking: !prevState.isOpenModalBooking
    }));
  };

  componentDidMount() {
    // Listen for booking modal events from other components
    window.addEventListener('openBookingModal', this.handleExternalBookingRequest);
  }

  componentWillUnmount() {
    window.removeEventListener('openBookingModal', this.handleExternalBookingRequest);
  }

  handleExternalBookingRequest = () => {
    this.setState({
      isOpenModalBooking: true
    });
  };

  handleConsultationClick = () => {
    // Open Facebook page or phone call
    window.open('https://www.facebook.com/profile.php?id=61581415480033', '_blank');
  };

  render() {
    const { language } = this.props;
    
    const sliderSettings = {
      dots: true,
      infinite: true,
      speed: 800,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      fade: true,
      cssEase: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      beforeChange: (current, next) => this.setState({ currentSlide: next }),
      customPaging: (i) => (
        <div className="custom-dot">
          <span></span>
        </div>
      ),
      appendDots: dots => (
        <div className="custom-dots-container">
          <ul>{dots}</ul>
        </div>
      )
    };

    const slides = [
      {
        id: 1,
        title: language === 'vi' ? 'Nha Khoa Hoàng Bình' : 'Hoang Binh Dental Clinic',
        subtitle: language === 'vi' ? 'Chăm sóc răng miệng hết mình' : 'Comprehensive Dental Care',
        description: language === 'vi' 
          ? 'Với đội ngũ bác sĩ giàu kinh nghiệm và trang thiết bị hiện đại, chúng tôi mang đến dịch vụ nha khoa chất lượng cao'
          : 'With experienced doctors and modern equipment, we provide high-quality dental services',
        image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2068&q=80',
        features: [
          language === 'vi' ? 'Bác sĩ chuyên khoa' : 'Specialist Doctors',
          language === 'vi' ? 'Trang thiết bị hiện đại' : 'Modern Equipment',
          language === 'vi' ? 'Dịch vụ toàn diện' : 'Comprehensive Services'
        ]
      },
      {
        id: 2,
        title: language === 'vi' ? 'Công nghệ tiên tiến' : 'Advanced Technology',
        subtitle: language === 'vi' ? 'Điều trị không đau, hiệu quả cao' : 'Painless, Highly Effective Treatment',
        description: language === 'vi' 
          ? 'Áp dụng công nghệ nha khoa tiên tiến nhất, đảm bảo quá trình điều trị an toàn, không đau và hiệu quả'
          : 'Applying the most advanced dental technology, ensuring safe, painless and effective treatment',
        image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2074&q=80',
        features: [
          language === 'vi' ? 'Laser nha khoa' : 'Dental Laser',
          language === 'vi' ? 'X-quang kỹ thuật số' : 'Digital X-ray',
          language === 'vi' ? 'Gây tê không đau' : 'Painless Anesthesia'
        ]
      },
      {
        id: 3,
        title: language === 'vi' ? 'Dịch vụ đa dạng' : 'Diverse Services',
        subtitle: language === 'vi' ? 'Từ điều trị đến thẩm mỹ' : 'From Treatment to Aesthetics',
        description: language === 'vi' 
          ? 'Cung cấp đầy đủ các dịch vụ nha khoa từ khám tổng quát, điều trị đến thẩm mỹ răng miệng'
          : 'Providing comprehensive dental services from general examination, treatment to dental aesthetics',
        image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
        features: [
          language === 'vi' ? 'Trồng răng Implant' : 'Dental Implants',
          language === 'vi' ? 'Niềng răng thẩm mỹ' : 'Orthodontics',
          language === 'vi' ? 'Bọc răng sứ' : 'Porcelain Crowns'
        ]
      }
    ];

    return (
      <div className="dental-slider-container">
        <Slider {...sliderSettings}>
          {slides.map((slide, index) => (
            <div key={slide.id} className="slide-item">
              <div className="slide-background" style={{ backgroundImage: `url(${slide.image})` }}>
                <div className="slide-overlay"></div>
                <div className="particles">
                  {[...Array(20)].map((_, i) => (
                    <div key={i} className={`particle particle-${i + 1}`}></div>
                  ))}
                </div>
                <div className="slide-content">
                  <div className="content-wrapper">
                    <div className="slide-text">
                      <h1 className="slide-title">{slide.title}</h1>
                      <h2 className="slide-subtitle">{slide.subtitle}</h2>
                      <p className="slide-description">{slide.description}</p>
                      
                      <div className="slide-features">
                        {slide.features.map((feature, idx) => (
                          <div key={idx} className="feature-item">
                            <div className="feature-icon">✓</div>
                            <span className="feature-text">{feature}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="slide-actions">
                        <button className="btn-primary booking-btn" onClick={this.handleBookingClick}>
                          <i className="fas fa-calendar-alt"></i>
                          {language === 'vi' ? 'Đặt lịch ngay' : 'Book Now'}
                          <span className="btn-badge">
                            {language === 'vi' ? 'MIỄN PHÍ' : 'FREE'}
                          </span>
                        </button>
                        <button className="btn-secondary" onClick={this.handleConsultationClick}>
                          <i className="fas fa-phone"></i>
                          {language === 'vi' ? 'Tư vấn miễn phí' : 'Free Consultation'}
                        </button>
                      </div>
                    </div>
                    
                    <div className="slide-visual">
                      <div className="floating-elements">
                        <div className="floating-tooth">🦷</div>
                        <div className="floating-sparkle">✨</div>
                        <div className="floating-heart">💙</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Slider>
        
        <div className="scroll-indicator">
          <div className="scroll-text">
            {language === 'vi' ? 'Cuộn xuống để khám phá' : 'Scroll to explore'}
          </div>
          <div className="scroll-arrow">
            <i className="fas fa-chevron-down"></i>
          </div>
        </div>
        
        {/* Booking Modal */}
        {this.state.isOpenModalBooking && (
          <BookingModal
            isOpenModal={this.state.isOpenModalBooking}
            toggleModal={this.toggleBookingModal}
          />
        )}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    language: state.app.language,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {};
};

export default connect(mapStateToProps, mapDispatchToProps)(DentalSlider);