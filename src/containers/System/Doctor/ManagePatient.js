import { Component } from "react";
import { connect } from "react-redux";
import { FormattedMessage } from "react-intl";
import "./ManagePatient.scss";
import {
  cancelBooking,
  getAllPatientForDoctor,
  postSendRemedy,
  getAllBooking,
} from "../../../services/userService";
import moment from "moment";
import { LANGUAGES } from "../../../utils";
import RemedyModal from "./RemedyModal";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import ClimbingBoxLoader from "react-spinners/ClimbingBoxLoader";
import { withRouter } from "../../../utils/withRouter"; //navigate
import Lightbox from "react-image-lightbox";
import "react-image-lightbox/style.css"; // This only needs to be imported once in your app

class ManagePatient extends Component {
  constructor(props) {
    super(props);
    this.state = {
      currentDate: moment(new Date()).startOf("day").valueOf(),
      dataPatient: [],
      isOpenRemedyModal: false,
      dataModal: {},
      isShowLoading: false,
      previewImgURL: "",
      // calendar state
      calendarMonth: moment(),
      bookingDates: {},
    };
  }

  async componentDidMount() {
    // load today's bookings and calendar highlights
    await Promise.all([this.getDataPatient(), this.loadBookingDates()]);
  }

  loadBookingDates = async () => {
    try {
      let { user } = this.props;
      let res = await getAllBooking();
      const map = {};
      if (res && res.errCode === 0 && Array.isArray(res.data) && user && user.id) {
        // Only include appointments CONFIRMED BY RECEPTIONIST (S2 status) for the current doctor
        res.data.forEach((item) => {
          if (item.doctorId === user.id && item.statusId === "S2") {
            const dateKey = moment(+item.date).format("YYYY-MM-DD");
            if (!map[dateKey]) map[dateKey] = { hasAny: false, hasUnconfirmed: false };
            map[dateKey].hasAny = true;
            // Doctor sees appointments confirmed by receptionist (S2)
          }
        });
      }
      this.setState({ bookingDates: map });
    } catch (error) {
      console.error("Failed to load booking dates", error);
    }
  };

  prevMonth = () => {
    this.setState((prev) => ({ calendarMonth: prev.calendarMonth.clone().subtract(1, "month") }));
  };

  nextMonth = () => {
    this.setState((prev) => ({ calendarMonth: prev.calendarMonth.clone().add(1, "month") }));
  };

  selectDate = (dayMoment) => {
    const selectedDate = dayMoment.startOf('day').valueOf();
    this.setState({ currentDate: selectedDate }, async () => {
      await this.getDataPatient();
    });
  };

  getDataPatient = async () => {
    let { user } = this.props;
    let { currentDate } = this.state;
    let formatedDate = moment(currentDate).startOf('day').valueOf();
    if (user && user.id) {
      let res = await getAllPatientForDoctor({
        doctorId: user.id,
        date: formatedDate,
      });
      if (res && res.errCode === 0) {
        this.setState({
          dataPatient: res.data,
        });
      }
    }
  };

  handleSelectWeekday = (weekday) => {
    const today = moment();
    let targetDate;
    
    const weekdayMap = {
      'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6, 'Sun': 0
    };
    
    const targetWeekday = weekdayMap[weekday];
    const currentWeekday = today.day();
    
    // Calculate days to add/subtract to get to target weekday
    let daysToAdd = targetWeekday - currentWeekday;
    if (daysToAdd < 0) {
      daysToAdd += 7; // Next week
    }
    
    targetDate = today.clone().add(daysToAdd, 'days');
    
    this.setState({ 
      currentDate: targetDate.startOf('day').valueOf(),
      calendarMonth: targetDate.clone()
    }, async () => {
      await this.getDataPatient();
    });
  };

  async componentDidUpdate(prevProps) {
    if (this.props.user !== prevProps.user) {
      await this.getDataPatient();
    }
  }

  handleOnChangeDatePicker = (date) => {
    this.setState(
      {
        currentDate: date[0],
      },
      async () => {
        await this.getDataPatient();
      }
    );
  };
  handleBtnConfirm = (item) => {
    if (item.imageRemedy) {
      let data = {
        doctorId: item.doctorId,
        patientId: item.patientId,
        email: item?.patientData?.email,
        timeType: item.timeType,
        patientName: item.patientData.firstName,
        imageRemedy: item.imageRemedy,
        token: item.token,
      };
      this.setState({
        isOpenRemedyModal: true,
        dataModal: data,
      });
    } else {
      if (this.props.language == "vi") {
        toast.info("Nha sĩ chưa tạo đơn thuốc cho bệnh nhân này!");
      } else {
        toast.info(
          "The doctor has not created a prescription for this patient!"
        );
      }
    }
  };
  handleBtnCreateRemedy = (item) => {
    const navigateLink = `/admin-dashboard/doctor/manage-patient/${item.id}`;
    this.props.navigate(navigateLink);
  };

  handleBtnCancel = async (item) => {
    this.setState({ isShowLoading: true });
    let res = await cancelBooking({
      doctorId: item.doctorId,
      patientId: item.patientId,
      timeType: item.timeType,
      date: item.date,
      statusId: item.statusId,
    });
    if (res && res.errCode === 0) {
      this.setState({ isShowLoading: false });
      if (this.props.language === "en") {
        toast.success("cancel appointment succeed!");
      } else {
        toast.success("Hủy cuộc hẹn thành công!");
      }
      await Promise.all([this.getDataPatient(), this.loadBookingDates()]);
    } else {
      this.setState({ isShowLoading: true });
      if (this.props.language === "en") {
        toast.error("Something wrongs...!");
      } else {
        toast.error("Lỗi!");
      }
    }
  };

  closeRemedyModal = () => {
    this.setState({
      isOpenRemedyModal: false,
      dataModal: {},
    });
  };


  sendRemedy = async (dataChild) => {
    let { dataModal } = this.state;
    this.setState({ isShowLoading: true });

    let totalCostData = null;
    let specialtyIdData = null;
    if (
      this.props.user &&
      this.props.user.Doctor_Infor &&
      this.props.user.Doctor_Infor.priceTypeData &&
      this.props.user.Doctor_Infor.priceTypeData.valueEn
    ) {
      totalCostData = this.props.user.Doctor_Infor.priceTypeData.valueEn;
    }
    if (
      this.props.user &&
      this.props.user.Doctor_Infor &&
      this.props.user.Doctor_Infor.specialtyId
    ) {
      specialtyIdData = this.props.user.Doctor_Infor.specialtyId;
    }

    let res = await postSendRemedy({
      email: dataChild.email,
      imgBase64: dataChild.imgBase64,
      doctorId: dataModal.doctorId,
      patientId: dataModal.patientId,
      bookingId: dataModal.id,
      historyId: dataModal.id, // Using booking ID as history ID for now
      paymentMethod: "CASH", // Default payment method
      timeType: dataModal.timeType,
      language: this.props.language,
      patientName: dataModal.patientName,
      totalCost: totalCostData,
      specialtyId: specialtyIdData,
    });
    if (res && res.errCode === 0) {
      this.setState({ isShowLoading: false });

      if (this.props.language == "en") {
        toast.success("Send Remedy succeed!");
      } else {
        toast.success("Gửi đơn thuốc thành công!");
      }
      this.closeRemedyModal();
      await Promise.all([this.getDataPatient(), this.loadBookingDates()]);
    } else {
      this.setState({ isShowLoading: true });
      if (this.props.language == "en") {
        toast.error("Something wrongs...!");
      } else {
        toast.error("Lỗi!");
      }
    }
    this.setState({ isShowLoading: false });
  };



  openPreviewImage = (item) => {
    if (!item.imageRemedy) {
      if (this.props.language === "vi") {
        toast.info("Chưa có đơn thuốc cho bệnh nhân này!");
      } else {
        toast.info("No prescription available for this patient!");
      }
      return;
    }

    try {
      let imageBase64 = new Buffer(item.imageRemedy, "base64").toString("binary");
      if (imageBase64) {
        this.setState({
          previewImgURL: imageBase64,
          isOpen: true,
        });
      }
    } catch (error) {
      console.error("Error processing prescription image:", error);
      if (this.props.language === "vi") {
        toast.error("Lỗi khi tải đơn thuốc!");
      } else {
        toast.error("Error loading prescription!");
      }
    }
  };

  render() {
    let {
      dataPatient,
      isOpenRemedyModal,
      dataModal,
    } = this.state;
    let { language } = this.props;

    return (
      <>
        <LoadingOverlay
          active={this.state.isShowLoading}
          spinner={<ClimbingBoxLoader color={"#86e7d4"} size={15} />}
        >
          <RemedyModal
            isOpenModal={isOpenRemedyModal}
            dataModal={dataModal}
            closeRemedyModal={this.closeRemedyModal}
            sendRemedy={this.sendRemedy}
          />


          <div className="manage-patient-container">
            <div className="page-header">
              <h2 className="page-title">
                <FormattedMessage id={"manage-patient.title"} />
              </h2>
              <div className="page-stats">
                <div className="stat-card">
                  <div className="stat-icon">📅</div>
                  <div className="stat-info">
                    <div className="stat-number">
                      {dataPatient.length}
                    </div>
                    <div className="stat-label">
                      {language === LANGUAGES.VI ? 'Lịch hẹn hôm nay' : 'Today\'s Appointments'}
                    </div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">⏰</div>
                  <div className="stat-info">
                    <div className="stat-number">
                      {dataPatient.filter(item => !item.imageRemedy).length}
                    </div>
                    <div className="stat-label">
                      {language === LANGUAGES.VI ? 'Chờ khám' : 'Waiting'}
                    </div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-info">
                    <div className="stat-number">
                      {dataPatient.filter(item => item.imageRemedy).length}
                    </div>
                    <div className="stat-label">
                      {language === LANGUAGES.VI ? 'Đã khám' : 'Completed'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="manage-patient-body">
              <div className="calendar-section">
                <div className="quick-actions">
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Mon')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === LANGUAGES.VI ? 'Thứ 2' : 'Monday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Tue')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === LANGUAGES.VI ? 'Thứ 3' : 'Tuesday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Wed')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === LANGUAGES.VI ? 'Thứ 4' : 'Wednesday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Thu')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === LANGUAGES.VI ? 'Thứ 5' : 'Thursday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Fri')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === LANGUAGES.VI ? 'Thứ 6' : 'Friday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Sat')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === LANGUAGES.VI ? 'Thứ 7' : 'Saturday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Sun')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === LANGUAGES.VI ? 'Chủ nhật' : 'Sunday'}
                    </span>
                  </div>
                </div>
                <div className="calendar-card">
                  <div className="calendar-container">
                    <div className="calendar-header">
                      <button className="cal-nav cal-nav-left" onClick={this.prevMonth} aria-label="Previous month">
                        <i className="fas fa-chevron-left"></i>
                      </button>
                      <div className="cal-title">
                        {language === LANGUAGES.VI 
                          ? `tháng ${this.state.calendarMonth.format("MM")} ${this.state.calendarMonth.format("YYYY")}`
                          : this.state.calendarMonth.format("MMMM YYYY")}
                      </div>
                      <button className="cal-nav cal-nav-right" onClick={this.nextMonth} aria-label="Next month">
                        <i className="fas fa-chevron-right"></i>
                      </button>
                    </div>
                    <div className="calendar-weekdays">
                      {language === LANGUAGES.VI 
                        ? ['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','CN'].map((d, i) => (
                            <div key={i} className="calendar-weekday">{d}</div>
                          ))
                        : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d, i) => (
                            <div key={i} className="calendar-weekday">{d}</div>
                          ))
                      }
                    </div>
                    <div className="calendar-grid">
                      {(() => {
                        const calendarMonth = this.state.calendarMonth;
                        const startOfMonth = calendarMonth.clone().startOf('month');
                        const endOfMonth = calendarMonth.clone().endOf('month');
                        const start = startOfMonth.clone().startOf('isoWeek');
                        const end = endOfMonth.clone().endOf('isoWeek');
                        const day = start.clone();
                        const days = [];
                        while (day.isSameOrBefore(end, 'day')) {
                          days.push(day.clone());
                          day.add(1, 'day');
                        }

                        return days.map((d, idx) => {
                          const isCurrentMonth = d.month() === calendarMonth.month();
                          const isToday = d.isSame(moment(), 'day');
                          // Fix: So sánh date chính xác hơn
                          const currentDateMoment = moment(this.state.currentDate);
                          const isSelected = currentDateMoment && d.isSame(currentDateMoment, 'day');
                          const dayKey = d.format('YYYY-MM-DD');
                          const bookingInfo = this.state.bookingDates[dayKey];
                          const hasAny = bookingInfo && bookingInfo.hasAny;
                          const hasUnconfirmed = bookingInfo && bookingInfo.hasUnconfirmed;

                          // Ưu tiên: selected > unconfirmed > has > today
                          let className = "calendar-day";
                          if (!isCurrentMonth) {
                            className += " calendar-day--muted";
                          } else if (isSelected) {
                            className += " calendar-day--selected";
                          } else if (hasUnconfirmed) {
                            className += " calendar-day--unconfirmed";
                          } else if (hasAny) {
                            className += " calendar-day--has";
                          } else if (isToday) {
                            className += " calendar-day--today";
                          }

                          return (
                            <div
                              key={idx}
                              className={className}
                              onClick={() => isCurrentMonth && this.selectDate(d)}
                            >
                              <div className="calendar-day-number">{d.date()}</div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>
              </div>
              <div className="table-section">
                <div className="table-manage-patient">
                <table>
                  <tbody>
                    <tr>
                      <th>#</th>
                      <th>
                        <FormattedMessage
                          id={"manage-patient.examination-time"}
                        />
                      </th>
                      <th>
                        <FormattedMessage id={"manage-patient.patient-name"} />
                      </th>
                      <th>
                        <FormattedMessage id={"manage-patient.address"} />
                      </th>
                      <th>
                        <FormattedMessage id={"manage-patient.phone-number"} />
                      </th>
                      <th>
                        <FormattedMessage id={"manage-patient.gender"} />
                      </th>
                      <th>
                        <FormattedMessage id={"manage-patient.reason"} />
                      </th>
                      <th>
                        <FormattedMessage id={"manage-patient.prescription"} />
                      </th>
                      <th>
                        <FormattedMessage id={"manage-patient.actions"} />
                      </th>
                    </tr>
                    {dataPatient && dataPatient.length > 0 ? (
                      dataPatient.map((item, index) => {
                        let time =
                          language === LANGUAGES.VI
                            ? item.timeTypeDataPatient.valueVi
                            : item.timeTypeDataPatient.valueEn;
                        let gender =
                          language === LANGUAGES.VI
                            ? item.patientGender == "M"
                              ? "Nam"
                              : "Nữ"
                            : item.patientGender == "M"
                            ? "Male"
                            : "Female";
                        return (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{time}</td>
                            <td>{item.patientName}</td>
                            <td>{item.patientAddress}</td>
                            <td>
                              {item.patientPhoneNumber
                                ? item.patientPhoneNumber
                                : ""}
                            </td>
                            <td>{gender}</td>
                            <td>{item.patientReason}</td>
                            <td>
                              {item.imageRemedy ? (
                                <div
                                  className="text-center pointer text-success"
                                  onClick={() => this.openPreviewImage(item)}
                                >
                                  <i className="fas fa-eye"></i> <FormattedMessage id={"manage-patient.view"} />
                                </div>
                              ) : (
                                <div className="text-center text-muted">
                                  <i className="fas fa-times"></i> {language === LANGUAGES.VI ? 'Chưa có' : 'Not available'}
                                </div>
                              )}
                            </td>
                            <td>
                              {item.imageRemedy ? (
                                // Nếu đã có đơn thuốc, chỉ hiển thị "Đã khám"
                                <div className="text-center">
                                  <span className="badge badge-success">
                                    <i className="fas fa-check-circle"></i>{" "}
                                    {language === LANGUAGES.VI ? "Đã khám" : "Completed"}
                                  </span>
                                </div>
                              ) : (
                                // Nếu chưa có đơn thuốc, hiển thị các nút hành động
                                <>
                                  <button
                                    className="btn btn-info mx-5"
                                    onClick={() => this.handleBtnCreateRemedy(item)}
                                  >
                                    <FormattedMessage
                                      id={"manage-patient.create-prescriptions"}
                                    />
                                  </button>
                                  <button
                                    className="btn btn-danger"
                                    onClick={() => this.handleBtnCancel(item)}
                                  >
                                    <FormattedMessage
                                      id={"manage-patient.cancel"}
                                    />
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="9" style={{ textAlign: "center" }}>
                          {language === LANGUAGES.VI
                            ? "Không có bệnh nhân đặt lịch vào ngày này"
                            : "No patients booked for this date"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          </div>

          {this.state.isOpen === true && (
            <Lightbox
              mainSrc={this.state.previewImgURL}
              onCloseRequest={() => this.setState({ isOpen: false })}
            />
          )}
        </LoadingOverlay>
      </>
    );
  }
}

const mapStateToProps = (state) => {
  return { language: state.app.language, user: state.user.userInfo };
};

const mapDispatchToProps = () => {
  return {};
};

export default withRouter(
  connect(mapStateToProps, mapDispatchToProps)(ManagePatient)
);
