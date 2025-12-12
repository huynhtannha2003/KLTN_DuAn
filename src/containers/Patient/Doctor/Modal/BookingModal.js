import React, { Component } from "react";
import { connect } from "react-redux";
import { FormattedMessage } from "react-intl";
import "./BookingModal.scss";
import { Modal } from "reactstrap";
import ProfileDoctor from "../ProfileDoctor";
import _ from "lodash";
import DatePicker from "../../../../components/Input/DatePicker";
import * as actions from "../../../../store/actions";
import { LANGUAGES } from "../../../../utils";
import Select from "react-select";
import { postPatientBookAppointment } from "../../../../services/userService";
import { toast } from "react-toastify";
import moment from "moment";
import localization from "moment/locale/vi"; //su dung chung cho cai mac dinh la tieng viet
import LoadingOverlay from "react-loading-overlay";
import { css } from "@emotion/react";
import BounceLoader from "react-spinners/BounceLoader";
import { withRouter } from "react-router";
import ConfirmDialog from "../../../../components/ConfirmDialog";


class BookingModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      patientName: "",
      phoneNumber: "",
      email: "",
      address: "",
      reason: "",
      birthday: "",
      selectedGender: "",
      doctorId: "",
      genders: "",
      timeType: "",
      isShowLoading: false,
      isConfirmDialogOpen: false,
    };
  }

  async componentDidMount() {

    if (this.props.userInfo && this.props.userInfo.email) {
      this.setState({
        email:this.props.userInfo.email
      })
    }

    this.props.getGenders();
  }

  buildDataGender = (data) => {
    let result = [];
    let language = this.props.language;

    if (data && data.length > 0) {
      data.map((item) => {
        let object = {};
        object.label = language === LANGUAGES.VI ? item.valueVi : item.valueEn;
        object.value = item.keyMap;
        result.push(object);
      });
    }
    return result;
  };

  async componentDidUpdate(prevProps, prevState, snapshot) {
    if (this.props.language !== prevProps.language) {
      this.setState({
        genders: this.buildDataGender(this.props.genders),
      });
    }

    if (this.props.userInfo !== prevProps.userInfo) {
      if(this.props.userInfo && this.props.userInfo.email){
          this.setState({
            email:this.props.userInfo.email
          })
      }
    }

    if (this.props.genders !== prevProps.genders) {
      this.setState({
        genders: this.buildDataGender(this.props.genders),
      });
    }

    if (this.props.dataTime !== prevProps.dataTime) {
      if (this.props.dataTime && !_.isEmpty(this.props.dataTime)) {
        let doctorId = this.props.dataTime.doctorId;
        let timeType = this.props.dataTime.timeType;
        this.setState({
          doctorId: doctorId,
          timeType: timeType,
        });
      }
    }
  }

  handleOnChangeInput = (event, id) => {
    let valueInput = event.target.value;
    let stateCopy = { ...this.state };
    stateCopy[id] = valueInput;
    this.setState({
      ...stateCopy,
    });
  };

  handleOnChangeDatePicker = (date) => {
    this.setState({
      birthday: date[0],
    });
  };

  handleChangeSelect = (selectedOption) => {
    this.setState({ selectedGender: selectedOption });
  };

  buildTimeBooking = (dataTime) => {
    let { language } = this.props;
    if (dataTime && !_.isEmpty(dataTime)) {
      let time =
        language === LANGUAGES.VI
          ? dataTime.timeTypeData.valueVi
          : dataTime.timeTypeData.valueEn;

      let date =
        language === LANGUAGES.VI
          ? moment.unix(+dataTime.date / 1000).format("dddd - DD/MM/YYYY")
          : moment
              .unix(+dataTime.date / 1000)
              .locale("en")
              .format("ddd - MM/DD/YYYY");
      return `${time} - ${date}`;
    }
    return "";
  };

  handleDoctorName = (dataTime) => {
    let { language } = this.props;
    // Defensive: ensure doctorData exists before reading its properties
    if (dataTime && dataTime.doctorData && !_.isEmpty(dataTime.doctorData)) {
      const last = dataTime.doctorData.lastName || "";
      const first = dataTime.doctorData.firstName || "";
      let name =
        language === LANGUAGES.VI
          ? `${last} ${first}`.trim()
          : `${first} ${last}`.trim();

      return name;
    }

    return "";
  };
  // Hàm kiểm tra dữ liệu đầu vào
  validateBookingData = () => {
    const {
      patientName,
      phoneNumber,
      email,
      address,
      reason,
      birthday,
      selectedGender
    } = this.state;

    // Kiểm tra các trường bắt buộc
    if (!patientName) {
      toast.error("Vui lòng nhập tên bệnh nhân!");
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

    if (!address) {
      toast.error("Vui lòng nhập địa chỉ!");
      return false;
    }

    if (!birthday) {
      toast.error("Vui lòng chọn ngày sinh!");
      return false;
    }

    if (!selectedGender) {
      toast.error("Vui lòng chọn giới tính!");
      return false;
    }

    if (!reason) {
      toast.error("Vui lòng nhập lý do khám!");
      return false;
    }

    return true;
  };

  handleConfirmBooking = async () => {
    // Kiểm tra dữ liệu đầu vào
    if (!this.validateBookingData()) {
      return;
    }

    // Sử dụng custom confirm dialog
    this.setState({ isConfirmDialogOpen: true });
  };

  handleConfirmDialogConfirm = async () => {
    this.setState({ isShowLoading: true });

    let { language } = this.props;
    let timeString = this.buildTimeBooking(this.props.dataTime);
    let doctorName = this.handleDoctorName(this.props.dataTime);

    let date = new Date(this.state.birthday).getTime();
    const payload = {
      // Provide both patientName (full) and firstName/lastName to match server expectations
      patientName: this.state.patientName,
      firstName: this.state.patientName || "",
      lastName: "",
      phoneNumber: this.state.phoneNumber,
      email: this.state.email,
      address: this.state.address,
      reason: this.state.reason,
      // prefer the timestamp from dataTime (provided by schedule), fallback to derived date
      date: this.props.dataTime?.date || new Date(this.state.birthday).getTime(),
      birthday: date,
      selectedGender: this.state.selectedGender?.value,
      // doctorId: try dataTime -> match.params -> state
      doctorId: this.props.dataTime?.doctorId || (this.props.match && this.props.match.params ? this.props.match.params.id : this.state.doctorId),
      // timeType should be the code (e.g. 'T1'). Prefer state, then dataTime
      timeType: this.state.timeType || this.props.dataTime?.timeType,
      language: language,
      timeString: timeString,
      doctorName: doctorName,
    };

    // Debug logs to help trace server errors
    console.log("Booking payload:", payload);

    let res = await postPatientBookAppointment(payload);
    console.log("Booking response:", res);

    if (res && res.errCode === 0) {
      this.setState({ isShowLoading: false });

      // Hiển thị thông báo thành công
      const successMessage = language === "en"
        ? "Appointment booked successfully, please wait for receptionist confirmation, booking information will be sent to Gmail"
        : "Đặt lịch thành công, vui lòng chờ lễ tân xác nhận, thông tin đặt lịch sẽ gửi về Gmail";

      toast.success(successMessage, {
        autoClose: 5000, // Hiển thị trong 5 giây
      });

      this.props.closeBookingClose();
    }
    else if(res && res.errCode === 3)
    {
      this.setState({ isShowLoading: false });
        if(language==="en"){
          toast.warn("The number of bookings has been exceeded at this time, please choose another time!");
        }else{
            toast.warn("Đã quá số lượng giới hạn đặt lịch vào thời gian này bạn vui lòng chọn khung thời gian khác!");
        }
    }
    else {
      this.setState({ isShowLoading: false });
      if(language==="en"){
          toast.error("Book a new appointment error!");
      }else{
          toast.error("Đặt lịch không thành công!");
      }
    }
  };
  render() {
    let { isOpenModal, closeBookingClose, dataTime } = this.props;

    let doctorId = dataTime && !_.isEmpty(dataTime) ? dataTime.doctorId : "";

    return (
      <LoadingOverlay
        active={this.state.isShowLoading}
        spinner={<BounceLoader color={"#86e7d4"} size={60} />}
      >
        <Modal
          isOpen={isOpenModal}
          className={"booking-modal-container"}
          size="lg"
          centered
        >
          <div className="booking-modal-content">
            <div className="booking-modal-header">
              <span className="left">
                <FormattedMessage id="patient.booking-modal.title" />
              </span>
              <span className="right" onClick={closeBookingClose}>
                <i className="fas fa-times"></i>
              </span>
            </div>
            <div className="booking-modal-body">
              {/* {JSON.stringify(dataTime)} */}
              <div className="doctor-infor">
                <ProfileDoctor
                  doctorId={doctorId}
                  isShowDescriptionDoctor={false}
                  dataTime={dataTime}
                  isShowLinkDetail={false}
                  isShowPrice={true}
                />
              </div>

              <div className="row">
                <div className="col-6 form-group">
                  <label>
                    <FormattedMessage id="patient.booking-modal.patientName" />
                  </label>
                  <input
                    className="form-control"
                    value={this.state.patientName}
                    onChange={(event) =>
                      this.handleOnChangeInput(event, "patientName")
                    }
                  />
                </div>
                <div className="col-6 form-group">
                  <label>
                    <FormattedMessage id="patient.booking-modal.phoneNumber" />
                  </label>
                  <input
                    className="form-control"
                    value={this.state.phoneNumber}
                    onChange={(event) =>
                      this.handleOnChangeInput(event, "phoneNumber")
                    }
                  />
                </div>
                <div className="col-6 form-group">
                  <label>
                    <FormattedMessage id="patient.booking-modal.email" />
                  </label>
                  <input
                    className="form-control"
                    value={this.state.email}
                    onChange={(event) =>
                      this.handleOnChangeInput(event, "email")
                    }
                  />
                </div>
                <div className="col-6 form-group">
                  <label>
                    <FormattedMessage id="patient.booking-modal.address" />
                  </label>
                  <input
                    className="form-control"
                    value={this.state.address}
                    onChange={(event) =>
                      this.handleOnChangeInput(event, "address")
                    }
                  />
                </div>
                <div className="col-12 form-group">
                  <label>
                    <FormattedMessage id="patient.booking-modal.reason" />
                  </label>
                  <input
                    className="form-control"
                    value={this.state.reason}
                    onChange={(event) =>
                      this.handleOnChangeInput(event, "reason")
                    }
                  />
                </div>
                <div className="col-6 form-group">
                  <label>
                    <FormattedMessage id="patient.booking-modal.birthday" />
                  </label>
                  <DatePicker
                    onChange={this.handleOnChangeDatePicker}
                    className="form-control"
                    value={this.state.birthday}
                  />
                </div>
                <div className="col-6 form-group">
                  <label>
                    <FormattedMessage id="patient.booking-modal.gender" />
                  </label>
                  <Select
                    value={this.state.selectedGender}
                    onChange={this.handleChangeSelect}
                    options={this.state.genders}
                  />
                </div>
              </div>
            </div>
            <div className="booking-modal-footer">
              <button
                className="btn-booking-confirm"
                onClick={() => this.handleConfirmBooking()}
              >
                <FormattedMessage id="patient.booking-modal.btnConfirm" />
              </button>
              <button
                className="btn-booking-cancel"
                onClick={closeBookingClose}
              >
                <FormattedMessage id="patient.booking-modal.btnCancel" />
              </button>
            </div>
          </div>
        </Modal>

        {/* Custom Confirm Dialog */}
        <ConfirmDialog
          isOpen={this.state.isConfirmDialogOpen}
          toggle={() => this.setState({ isConfirmDialogOpen: false })}
          title="NHA KHOA HOÀNG BÌNH"
          message="Bạn có chắc muốn đặt lịch không?"
          onConfirm={this.handleConfirmDialogConfirm}
          confirmText="OK"
          cancelText="Hủy"
        />
      </LoadingOverlay>
    );
  }
}

const mapStateToProps = (state) => {
  return { language: state.app.language, genders: state.admin.genders, isLoggedIn: state.user.isLoggedIn, userInfo: state.user.userInfo };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getGenders: () => dispatch(actions.fetchGenderStart()),
  };
};

export default withRouter(connect(mapStateToProps, mapDispatchToProps)(BookingModal));
