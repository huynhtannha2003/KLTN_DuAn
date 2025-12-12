import React, { Component } from "react";
import { connect } from "react-redux";
import { Modal } from "reactstrap";
import Select from "react-select";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import { BounceLoader } from "react-spinners";
import {
  getAllClinic,
  getAllDoctors,
  getAllSpecialty,
  postPatientBookAppointment,
  getDoctorAvailableSchedule,
} from "../../../services/userService";
import "./BookingModal.scss";
import DatePicker from "../../../components/Input/DatePicker";

class BookingModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      patientName: "",
      lastName: "",
      phoneNumber: "",
      email: "",
      address: "", // Khởi tạo địa chỉ
      reason: "",
      selectedDate: "",
      selectedTime: "",
      selectedDoctor: "",
      selectedService: "",
      selectedGender: "", // Khởi tạo giới tính
      isShowLoading: false,
      doctors: [],
      services: [],
      times: [],
      // Thêm state cho validation errors
      validationErrors: {
        selectedDate: "",
        phoneNumber: "",
        email: "",
        captcha: "",
      },
      // Thêm state cho CAPTCHA
      captcha: {
        question: "",
        answer: "",
        userAnswer: "",
      },
    };
  }

  componentDidMount() {
    // Chỉ tạo CAPTCHA nếu user chưa đăng nhập
    const { isLoggedIn } = this.props;
    if (!isLoggedIn) {
      this.generateCaptcha();
    }

    this.loadDoctorsAndServices().then(() => {
      const { selectedSpecialtyId } = this.props;
      if (!selectedSpecialtyId) {
        console.warn("selectedSpecialtyId is not provided");
      } else {
        this.preselectService(selectedSpecialtyId);
      }
    });

    // Tự động fill thông tin nếu đã đăng nhập
    this.fillUserInfo();
  }

  // Hàm tự động fill thông tin user đã đăng nhập
  fillUserInfo = () => {
    const { isLoggedIn, userInfo } = this.props;

    if (isLoggedIn && userInfo) {
      this.setState({
        patientName: userInfo.firstName || "",
        lastName: userInfo.lastName || "",
        phoneNumber: userInfo.phonenumber || "",
        email: userInfo.email || "",
        address: userInfo.address || "",
        selectedGender: userInfo.gender ? {
          value: userInfo.gender,
          label: userInfo.gender === "M" ? "Nam" : "Nữ"
        } : "",
      });
    }
  };

  // Danh sách các câu hỏi CAPTCHA cố định
  captchaQuestions = [
    { question: "5 + 3 = ?", answer: "8" },
    { question: "10 - 4 = ?", answer: "6" },
    { question: "7 × 2 = ?", answer: "14" },
    { question: "15 ÷ 3 = ?", answer: "5" },
    { question: "9 + 6 = ?", answer: "15" },
  ];

  // Hàm tạo CAPTCHA ngẫu nhiên
  generateCaptcha = () => {
    const randomIndex = Math.floor(Math.random() * this.captchaQuestions.length);
    const selectedCaptcha = this.captchaQuestions[randomIndex];

    this.setState({
      captcha: {
        question: selectedCaptcha.question,
        answer: selectedCaptcha.answer,
        userAnswer: "",
      },
      validationErrors: {
        ...this.state.validationErrors,
        captcha: "",
      },
    });
  };

  handleOnChangeInput = (event, field) => {
    const value = event.target.value;

    if (field === "captchaAnswer") {
      // Xử lý riêng cho CAPTCHA
      this.setState({
        captcha: {
          ...this.state.captcha,
          userAnswer: value,
        },
      });
      this.validateField(field, value);
    } else {
      this.setState({
        [field]: value,
      });
      // Real-time validation
      this.validateField(field, value);
    }
  };

  // Hàm validation real-time cho từng field
  validateField = (field, value) => {
    const { validationErrors, captcha } = this.state;
    let newErrors = { ...validationErrors };

    switch (field) {
      case "phoneNumber":
        const phoneRegex = /^[0-9]{10,11}$/;
        if (value && !phoneRegex.test(value)) {
          newErrors.phoneNumber = "Số điện thoại phải có 10-11 chữ số";
        } else {
          newErrors.phoneNumber = "";
        }
        break;
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value && !emailRegex.test(value)) {
          newErrors.email = "Email không đúng định dạng";
        } else {
          newErrors.email = "";
        }
        break;
      case "captchaAnswer":
        if (value && value.trim() !== captcha.answer) {
          newErrors.captcha = "Kết quả không đúng";
        } else {
          newErrors.captcha = "";
        }
        break;
      default:
        break;
    }

    this.setState({ validationErrors: newErrors });
  };

  handleOnChangeDate = (date) => {
    this.setState({
      selectedDate: date[0],
      selectedTime: "", // Reset thời gian khi thay đổi ngày
    }, () => {
      // Nếu đã chọn bác sĩ, tải lại danh sách khung giờ có thể đặt lịch
      const { selectedDoctor, selectedDate } = this.state;
      if (selectedDoctor && selectedDoctor.value && selectedDate) {
        this.loadAvailableTimeSlots(selectedDoctor.value, selectedDate);
      }
    });
  };

  handleOnChangeSelect = (selectedOption, field) => {
    this.setState({
      [field]: selectedOption,
    }, () => {
      // Nếu thay đổi bác sĩ, tải lại danh sách khung giờ có thể đặt lịch
      if (field === "selectedDoctor") {
        const { selectedDoctor, selectedDate } = this.state;
        if (selectedDoctor && selectedDoctor.value && selectedDate) {
          this.loadAvailableTimeSlots(selectedDoctor.value, selectedDate);
        }
        // Reset thời gian khi thay đổi bác sĩ
        this.setState({ selectedTime: "" });
      }
    });
  };
  preselectService = (specialtyId) => {
    const { services } = this.state;
    const selectedService = services?.find(
      (service) => service.value === specialtyId
    );
    if (selectedService) {
      this.setState({ selectedService });
    } else {
      console.warn("Service not found for the given ID:", specialtyId);
    }
  };

  handleOnChangeSelect = (selectedOption, field) => {
    this.setState({
      [field]: selectedOption,
    }, () => {
      // Nếu thay đổi bác sĩ, tải lại danh sách khung giờ có thể đặt lịch
      if (field === "selectedDoctor") {
        const { selectedDoctor, selectedDate } = this.state;
        if (selectedDoctor && selectedDoctor.value && selectedDate) {
          this.loadAvailableTimeSlots(selectedDoctor.value, selectedDate);
        }
        // Reset thời gian khi thay đổi bác sĩ
        this.setState({ selectedTime: "" });
      }
    });
  };

  handleOnChangeDate = (date) => {
    const selectedDate = date[0];

    // Validate ngày được chọn
    const { validationErrors } = this.state;
    let newErrors = { ...validationErrors };

    if (selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDateObj = new Date(selectedDate);
      selectedDateObj.setHours(0, 0, 0, 0);

      if (selectedDateObj < today) {
        newErrors.selectedDate = "Không được chọn ngày trong quá khứ";
      } else {
        newErrors.selectedDate = "";
      }
    } else {
      newErrors.selectedDate = "";
    }

    this.setState({
      selectedDate: selectedDate,
      selectedTime: "", // Reset thời gian khi thay đổi ngày
      validationErrors: newErrors,
    }, () => {
      // Nếu đã chọn bác sĩ và ngày hợp lệ, tải lại danh sách khung giờ có thể đặt lịch
      const { selectedDoctor } = this.state;
      if (selectedDoctor && selectedDoctor.value && selectedDate && !newErrors.selectedDate) {
        this.loadAvailableTimeSlots(selectedDoctor.value, selectedDate);
      }
    });
  };

  // Hàm lấy danh sách khung giờ có thể đặt lịch từ API
  loadAvailableTimeSlots = async (doctorId, date) => {
    if (!doctorId || !date) {
      return;
    }

    try {
      // Chuyển đổi date thành timestamp nếu nó là đối tượng Date
      const formattedDate = date instanceof Date ? date.getTime() : date;

      // Gọi API để lấy danh sách khung giờ có thể đặt lịch
      const res = await getDoctorAvailableSchedule(doctorId, formattedDate);

      if (res && res.errCode === 0 && res.data) {
        // Chuyển đổi dữ liệu từ API thành định dạng phù hợp cho Select
        const availableTimes = res.data.map(item => ({
          value: item.timeType,
          label: item.timeTypeData.valueVi,
          timeData: item.timeTypeData
        }));

        this.setState({ times: availableTimes });
      } else {
        // Nếu không có khung giờ nào, hiển thị mảng rỗng
        this.setState({ times: [] });
        toast.warn("Không có khung giờ trống cho bác sĩ này vào ngày đã chọn!");
      }
    } catch (error) {
      console.error("Error loading available time slots:", error);
      toast.error("Có lỗi xảy ra khi tải khung giờ!");
      this.setState({ times: [] });
    }
  }

  convertBufferToBase64 = (bufferArray) => {
    if (!bufferArray || bufferArray.length === 0) {
      console.warn("Invalid buffer array:", bufferArray);
      return ""; // Trả về chuỗi rỗng nếu buffer không hợp lệ
    }
    const imageBase64 = new Buffer(bufferArray, "base64").toString("binary");
    return imageBase64;
  };

  loadDoctorsAndServices = async () => {
    try {
      const [doctorsRes, specialtiesRes] = await Promise.all([
        getAllDoctors(),
        getAllSpecialty(),
      ]);
      if (doctorsRes?.errCode === 0 && specialtiesRes?.errCode === 0) {
        const doctors = doctorsRes.data.map((doc) => ({
          value: doc.id,
          label: `${doc.lastName} ${doc.firstName}`,
          image: this.convertBufferToBase64(doc.image),
        }));
        const services = specialtiesRes.data.map((specialty) => ({
          value: specialty.id,
          label: specialty.name,
          image: specialty.image, // Thêm hình ảnh
        }));

        this.setState({ doctors, services });
      } else {
        toast.error("Không thể tải dữ liệu!");
      }
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Có lỗi xảy ra khi tải dữ liệu!");
    }
  };

  // Hàm kiểm tra dữ liệu đầu vào
  validateBookingData = () => {
    const {
      patientName,
      lastName,
      phoneNumber,
      email,
      selectedDate,
      selectedTime,
      selectedService,
      selectedDoctor,
      address,
      selectedGender
    } = this.state;

    // Kiểm tra các trường bắt buộc
    if (!patientName || !lastName) {
      toast.error("Vui lòng nhập đầy đủ họ và tên!");
      return false;
    }

    if (!phoneNumber) {
      toast.error("Vui lòng nhập số điện thoại!");
      return false;
    }

    // Kiểm tra định dạng số điện thoại
    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(phoneNumber)) {
      toast.error("Số điện thoại phải có 10-11 chữ số!");
      return false;
    }

    if (!email) {
      toast.error("Vui lòng nhập email!");
      return false;
    }

    // Kiểm tra định dạng email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Email không đúng định dạng!");
      return false;
    }

    if (!selectedDate) {
      toast.error("Vui lòng chọn ngày đặt lịch!");
      return false;
    }

    // Kiểm tra ngày không được chọn quá khứ
    const selectedDateObj = new Date(selectedDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDateObj < today) {
      toast.error("Không được chọn ngày trong quá khứ!");
      return false;
    }

    if (!selectedTime) {
      toast.error("Vui lòng chọn giờ đặt lịch!");
      return false;
    }

    if (!selectedService) {
      toast.error("Vui lòng chọn dịch vụ!");
      return false;
    }

    if (!selectedDoctor) {
      toast.error("Vui lòng chọn bác sĩ!");
      return false;
    }

    if (!address) {
      toast.error("Vui lòng nhập địa chỉ!");
      return false;
    }

    if (!selectedGender) {
      toast.error("Vui lòng chọn giới tính!");
      return false;
    }

    return true;
  };

  handleConfirmBooking = async () => {
    // Kiểm tra dữ liệu đầu vào
    if (!this.validateBookingData()) {
      return;
    }

    // Hiển thị thông báo xác nhận đơn giản
    if (!window.confirm("NHA KHOA HOÀNG BÌNH hỏi bạn có chắc muốn đặt lịch không?")) {
      return;
    }

    this.setState({ isShowLoading: true });

    try {
      const {
        patientName,
        lastName,
        phoneNumber,
        reason,
        address,
        selectedGender,
        email,
        selectedDate,
        selectedTime,
        selectedDoctor,
        selectedService,
      } = this.state;

      // Format ngày và thời gian
      const formattedDate = new Date(selectedDate).getTime();
      const timeString = `${selectedTime.label} - ${new Date(
        selectedDate
      ).toLocaleDateString("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })}`;

      const payload = {
        patientName: `${lastName} ${patientName}`,
        firstName: `${patientName}`,
        lastName: `${lastName}`,
        phoneNumber,
        email,
        address,
        reason,
        date: formattedDate,
        birthday: formattedDate,
        selectedGender: selectedGender.value,
        doctorId: selectedDoctor.value,
        specialtyId: selectedService.value,
        timeType: selectedTime.value,
        language: "vi",
        timeString: timeString,
        doctorName: `${selectedDoctor.label}`,
      };

      const response = await postPatientBookAppointment(payload);

      if (response && response.errCode === 0) {
        // Hiển thị thông báo thành công
        const successMessage = "Đặt lịch thành công, vui lòng chờ lễ tân xác nhận, thông tin đặt lịch sẽ gửi về Gmail";

        toast.success(successMessage, {
          autoClose: 5000, // Hiển thị trong 5 giây
        });

        this.props.toggleModal();
      } else if (response && response.errCode === 3) {
        toast.warn("Khung giờ này đã đầy, vui lòng chọn giờ khác!");
      } else {
        toast.error("Đặt lịch thất bại, vui lòng thử lại!");
      }
    } catch (error) {
      console.error("Error booking appointment:", error);
      toast.error("Có lỗi xảy ra, vui lòng thử lại sau!");
    } finally {
      this.setState({ isShowLoading: false });
    }
  };

  render() {
    const { isOpenModal, toggleModal } = this.props;
    const {
      isShowLoading,
      patientName,
      lastName,
      phoneNumber,
      email,
      address, // Thêm địa chỉ
      reason,
      selectedDate,
      selectedTime,
      selectedDoctor,
      selectedService,
      selectedGender, // Thêm giới tính
    } = this.state;

    const customSingleValue = ({ data }) => (
      <div style={{ display: "flex", alignItems: "center" }}>
        <img
          src={data.image}
          alt={data.label}
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            marginRight: 10,
          }}
        />
        {data.label}
      </div>
    );

    const customOption = (props) => {
      const { data, innerRef, innerProps } = props;
      return (
        <div
          ref={innerRef}
          {...innerProps}
          style={{
            display: "flex",
            alignItems: "center",
            padding: 10,
            cursor: "pointer",
          }}
        >
          <img
            src={data.image}
            alt={data.label}
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              marginRight: 10,
            }}
          />
          {data.label}
        </div>
      );
    };
    return (
      <LoadingOverlay
        active={isShowLoading}
        spinner={<BounceLoader color={"#86e7d4"} size={60} />}
      >
        <Modal
          isOpen={isOpenModal}
          toggle={toggleModal}
          centered
          size="lg"
          className="booking-modal"
        >
          <div className="modal-header">
            <h5>Đặt Lịch Hẹn</h5>
            <button className="close-btn" onClick={toggleModal}>
              ✕
            </button>
          </div>
          <form className="form-container">
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Chọn Dịch Vụ</label>
              <Select
                value={selectedService}
                onChange={(option) =>
                  this.handleOnChangeSelect(option, "selectedService")
                }
                options={this.state.services}
                placeholder="Chọn dịch vụ..."
                components={{
                  SingleValue: customSingleValue,
                  Option: customOption,
                }}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Chọn Bác Sĩ</label>
              <Select
                value={selectedDoctor}
                onChange={(option) =>
                  this.handleOnChangeSelect(option, "selectedDoctor")
                }
                options={this.state.doctors}
                placeholder="Chọn bác sĩ..."
                components={{
                  SingleValue: customSingleValue,
                  Option: customOption,
                }}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Họ</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => this.handleOnChangeInput(e, "lastName")}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Tên</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => this.handleOnChangeInput(e, "patientName")}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => this.handleOnChangeInput(e, "email")}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Số Điện Thoại</label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => this.handleOnChangeInput(e, "phoneNumber")}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Ngày Đặt Lịch</label>
              <DatePicker
                value={selectedDate}
                onChange={this.handleOnChangeDate}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Giờ Đặt Lịch</label>
              <Select
                value={selectedTime}
                onChange={(option) =>
                  this.handleOnChangeSelect(option, "selectedTime")
                }
                options={this.state.times}
                placeholder="Chọn giờ..."
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Địa Chỉ</label>
              <input
                type="text"
                value={address}
                onChange={(e) => this.handleOnChangeInput(e, "address")}
              />
            </div>
            <div style={{ flex: "1 1 calc(50% - 15px)" }}>
              <label>Giới Tính</label>
              <Select
                value={selectedGender}
                onChange={(option) =>
                  this.handleOnChangeSelect(option, "selectedGender")
                }
                options={[
                  { value: "M", label: "Nam" },
                  { value: "F", label: "Nữ" },
                ]}
                placeholder="Chọn giới tính..."
              />
            </div>
            <div style={{ flex: "1 1 100%" }}>
              <label>Lý Do</label>
              <textarea
                rows="3"
                value={reason}
                onChange={(e) => this.handleOnChangeInput(e, "reason")}
              ></textarea>
            </div>
          </form>
          <div className="button-group">
            <button onClick={this.handleConfirmBooking}>Xác Nhận</button>
            <button onClick={toggleModal}>Hủy Bỏ</button>
          </div>
        </Modal>
      </LoadingOverlay>
    );
  }
}

const mapStateToProps = (state) => ({
  language: state.app.language,
  isLoggedIn: state.user.isLoggedIn,
  userInfo: state.user.userInfo,
});

export default connect(mapStateToProps)(BookingModal);
