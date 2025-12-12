import React, { Component } from "react";
import { connect } from "react-redux";
import { Modal } from "reactstrap";
import Select from "react-select";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import { BounceLoader } from "react-spinners";
import DatePicker from "../../../../components/Input/DatePicker";
import {
  getAllDoctors,
  getAllSpecialty,
  postPatientBookAppointment,
  getDoctorAvailableSchedule,
} from "../../../../services/userService";
import "./BookingModal.scss";

class BookingModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      patientName: props.patientData?.firstName || "", // Gộp họ và tên
      lastName: props.patientData?.lastName || "",
      phoneNumber: props.patientData?.phonenumber || "",
      email: props.patientData?.email || "",
      address: props.patientData?.address || "",
      reason: props.patientData?.reason || "", // Nếu có lý do từ patientData
      selectedDate: "",
      selectedTime: "",
      selectedDoctor: "",
      selectedService: "",
      selectedGender: props.patientData?.gender
        ? {
            value: props.patientData.gender,
            label: props.patientData.gender === "M" ? "Nam" : "Nữ",
          }
        : "",
      isShowLoading: false,
      doctors: [],
      services: [],
      times: [],
      // Thêm state cho validation errors
      validationErrors: {
        selectedDate: "",
        phoneNumber: "",
        email: "",
      },
    };
  }

  handleOnChangeInput = (event, field) => {
    const value = event.target.value;
    this.setState({
      [field]: value,
    });

    // Real-time validation
    this.validateField(field, value);
  };

  // Hàm validation real-time cho từng field
  validateField = (field, value) => {
    const { validationErrors } = this.state;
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
      default:
        break;
    }

    this.setState({ validationErrors: newErrors });
  };

  handleOnChangeDate = (date) => {
    const selectedDate = date[0];

    // Validate ngày được chọn (không cần kiểm tra quá khứ cho admin)
    const { validationErrors } = this.state;
    let newErrors = { ...validationErrors };
    newErrors.selectedDate = ""; // Admin có thể chọn ngày trong quá khứ

    this.setState({
      selectedDate: selectedDate,
      selectedTime: "", // Reset thời gian khi thay đổi ngày
      validationErrors: newErrors,
    }, () => {
      // Nếu đã chọn bác sĩ, tải lại danh sách khung giờ có thể đặt lịch
      const { selectedDoctor } = this.state;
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
  componentDidMount() {
    console.log("componentDidMount called");
    this.loadDoctorsAndServices();
  }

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
    console.log("loadDoctorsAndServices called");
    try {
      const [doctorsRes, specialtiesRes] = await Promise.all([
        getAllDoctors(),
        getAllSpecialty(),
      ]);
      console.log("API responses:", doctorsRes, specialtiesRes);
      if (doctorsRes?.errCode === 0 && specialtiesRes?.errCode === 0) {
        // Defensive: filter out any falsy/invalid doctor entries before mapping
        const rawDoctors = Array.isArray(doctorsRes.data) ? doctorsRes.data.filter(Boolean) : [];
        const doctors = rawDoctors.map((doc) => ({
          value: doc?.id,
          label: `${doc?.lastName || ''} ${doc?.firstName || ''}`.trim(),
          image: this.convertBufferToBase64(doc?.image),
        }));
        const services = specialtiesRes.data.map((specialty) => ({
          value: specialty.id,
          label: specialty.name,
          image: specialty.image, // Thêm hình ảnh
        }));

        console.log("Doctors:", doctors); // Kiểm tra dữ liệu bác sĩ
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
      selectedGender,
      validationErrors
    } = this.state;

    // Kiểm tra các lỗi validation đã được hiển thị trực tiếp
    if (validationErrors.phoneNumber || validationErrors.email) {
      toast.error("Vui lòng sửa các lỗi đã được đánh dấu!");
      return false;
    }

    // Kiểm tra các trường bắt buộc
    if (!patientName || !lastName) {
      toast.error("Vui lòng nhập đầy đủ họ và tên!");
      return false;
    }

    if (!phoneNumber) {
      toast.error("Vui lòng nhập số điện thoại!");
      return false;
    }

    if (!email) {
      toast.error("Vui lòng nhập email!");
      return false;
    }

    if (!selectedDate) {
      toast.error("Vui lòng chọn ngày đặt lịch!");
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
        statusId: "S2",
        timeString: timeString,
        doctorName: `${selectedDoctor.label}`,
      };

      console.log("Payload:", payload);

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
                // Admin có thể chọn ngày quá khứ, không cần minDate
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
