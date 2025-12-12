import React, { Component } from "react";
import { connect } from "react-redux";
import { FormattedMessage } from "react-intl";
import "./ManagePatient.scss";
import "./ReceptionistTheme.scss";

import DatePicker from "../../../../components/Input/DatePicker";
import {
  cancelBooking,
  getAllBooking,
  postSendRemedy,
  postCreateRemedy,
  changeStatusBookingById,
  getAllPatientForUser,
} from "../../../../services/userService";
import moment from "moment";
import { LANGUAGES } from "../../../../utils";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import ClimbingBoxLoader from "react-spinners/ClimbingBoxLoader";
import { withRouter } from "../../../../utils/withRouter"; //navigate
import Lightbox from "react-image-lightbox";
import "react-image-lightbox/style.css"; // This only needs to be imported once in your app
import UpdateBookingModal from "./UpdateBookingModal";

class ManageBooking extends Component {
  constructor(props) {
    super(props);
    this.state = {
      currentDate: null,
      dataPatient: [],
      isOpenRemedyModal: false,
      isOpenCreateImageRemedyModal: false,
      dataModal: {},
      dataModalCreateRemedy: {},
      isShowLoading: false,
      previewImgURL: "",
      calendarMonth: moment(),
      bookingDates: {}, // map YYYY-MM-DD -> { hasAny: bool, hasUnconfirmed: bool }
    };
  }

  async componentDidMount() {
    // Only load booking date highlights on mount. Do not load the full patient list
    // until a date is selected by the user.
    await this.loadBookingDates();
  }

  // Build a map of days that have bookings and whether any are unconfirmed (S1)
  loadBookingDates = async () => {
    try {
      let res = await getAllBooking();
      const map = {};
      if (res && res.errCode === 0 && Array.isArray(res.data)) {
        res.data.forEach((item) => {
          // item.date may be timestamp (ms) or string
          const dateKey = moment(+item.date).format("YYYY-MM-DD");
          if (!map[dateKey]) map[dateKey] = { hasAny: false, hasUnconfirmed: false };
          map[dateKey].hasAny = true;
          if (item.statusId === "S1") map[dateKey].hasUnconfirmed = true;
        });
      }
      this.setState({ bookingDates: map });
    } catch (error) {
      console.error('Failed to load booking dates', error);
    }
  };

  // Calendar navigation helpers
  prevMonth = () => {
    this.setState((prev) => ({ calendarMonth: prev.calendarMonth.clone().subtract(1, "month") }));
  };

  nextMonth = () => {
    this.setState((prev) => ({ calendarMonth: prev.calendarMonth.clone().add(1, "month") }));
  };

  selectDate = (dayMoment) => {
    const iso = dayMoment.format("YYYY-MM-DD");
    this.setState({ currentDate: iso }, async () => {
      await this.getDataPatient();
    });
  };

  getDataPatient = async () => {
    let { user } = this.props;
    let { currentDate } = this.state;

    if (user && user.id) {
      // If no date selected, do not load patient list (hide initial list)
      if (!currentDate || isNaN(new Date(currentDate).getTime())) {
        this.setState({ dataPatient: [] });
        return;
      }

      // If valid date, call API getAllPatientForUser
      let formatedDate = moment(currentDate).startOf('day').valueOf();
      let res = await getAllPatientForUser({ date: formatedDate });

      if (res && res.errCode === 0) {
        // Sort the data: S1 first
        let sortedData = res.data.sort((a, b) => {
          if (a.statusId === "S1" && b.statusId !== "S1") return -1;
          if (a.statusId !== "S1" && b.statusId === "S1") return 1;
          return 0;
        });

        this.setState({ dataPatient: sortedData });
      } else {
        this.setState({ dataPatient: [] });
      }
    }
  };

  async componentDidUpdate(prevProps, prevState, snapshot) {
    if (this.props.language !== prevProps.language) {
      // Optionally handle language change
    }
    if (this.props.user !== prevProps.user) {
      await this.getDataPatient();
    }
  }

  handleSelectWeekday = (selectedDay) => {
    const currentDate = new Date();
    const currentDay = currentDate.getDay();
    const daysOfWeek = {
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
      Sun: 0,
    };

    const difference = daysOfWeek[selectedDay] - currentDay;
    currentDate.setDate(currentDate.getDate() + difference);

    const formattedDate = currentDate.toISOString().split('T')[0]; // 'YYYY-MM-DD'

    this.setState(
      { currentDate: formattedDate },
      async () => {
        await this.getDataPatient(); // Load patients for the new date
      }
    );
  };

  handleBtnConfirm = async (item) => {
    this.setState({ isShowLoading: true });
    try {
      let res = await changeStatusBookingById({
        id: item.id,
        statusId: "S2", // Update status to S2 (Confirmed)
      });

      if (res && res.errCode === 0) {
        const successMessage = this.props.language === LANGUAGES.VI
          ? res.emailSent 
            ? "Xác nhận lịch hẹn thành công! Email xác nhận đã được gửi đến bệnh nhân."
            : "Xác nhận lịch hẹn thành công!"
          : res.emailSent
            ? "Appointment confirmed successfully! Confirmation email sent to patient."
            : "Appointment confirmed successfully!";
            
        toast.success(successMessage);
        await this.getDataPatient(); // Reload the patient list
        await this.loadBookingDates();
      } else {
        toast.error(
          this.props.language === LANGUAGES.VI
            ? "Xác nhận lịch hẹn thất bại!"
            : "Failed to confirm appointment!"
        );
      }
    } catch (error) {
      toast.error(
        this.props.language === LANGUAGES.VI
          ? "Có lỗi xảy ra!"
          : "An error occurred!"
      );
      console.error("Error confirming appointment:", error);
    } finally {
      this.setState({ isShowLoading: false });
    }
  };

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

  handleUpdateBooking = (item) => {
    this.setState({
      isOpenRemedyModal: true, // Open modal to update booking
      dataModal: item, // Save booking info to update
    });
  };

  handleBtnCancel = async (item) => {
    const confirmCancel = window.confirm(
      this.props.language === LANGUAGES.VI
        ? "Bạn có chắc chắn muốn hủy lịch hẹn này không?"
        : "Are you sure you want to cancel this appointment?"
    );

    if (!confirmCancel) {
      return; // If user doesn't confirm, exit the function
    }

    this.setState({ isShowLoading: true });
    try {
      let res = await changeStatusBookingById({
        id: item.id,
        statusId: "S4", // Update status to S4 (Cancelled)
      });

      if (res && res.errCode === 0) {
        toast.success(
          this.props.language === LANGUAGES.VI
            ? "Hủy lịch hẹn thành công!"
            : "Appointment cancelled successfully!"
        );
        await this.getDataPatient(); // Reload the patient list
        await this.loadBookingDates();
      } else {
        toast.error(
          this.props.language === LANGUAGES.VI
            ? "Hủy lịch hẹn thất bại!"
            : "Failed to cancel appointment!"
        );
      }
    } catch (error) {
      toast.error(
        this.props.language === LANGUAGES.VI
          ? "Có lỗi xảy ra!"
          : "An error occurred!"
      );
      console.error("Error cancelling appointment:", error);
    } finally {
      this.setState({ isShowLoading: false });
    }
  };

  render() {
    let { dataPatient } = this.state;
    let { language } = this.props;

    return (
      <>
        <LoadingOverlay
          active={this.state.isShowLoading}
          spinner={<ClimbingBoxLoader color={"#86e7d4"} size={15} />}
        >
          <div className="manage-patient-container">
            <div className="page-header">
              <div className="page-stats">
                <div className="stat-card">
                  <div className="stat-icon">📊</div>
                  <div className="stat-info">
                    <div className="stat-number">{dataPatient.length}</div>
                    <div className="stat-label">
                      {language === 'vi' ? 'Lịch hẹn hôm nay' : 'Today\'s Appointments'}
                    </div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">⏰</div>
                  <div className="stat-info">
                    <div className="stat-number">
                      {dataPatient.filter(item => item.statusId === 'S1').length}
                    </div>
                    <div className="stat-label">
                      {language === 'vi' ? 'Chưa xác nhận' : 'Pending'}
                    </div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-info">
                    <div className="stat-number">
                      {dataPatient.filter(item => item.statusId === 'S2').length}
                    </div>
                    <div className="stat-label">
                      {language === 'vi' ? 'Đã xác nhận' : 'Confirmed'}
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
                      {language === 'vi' ? 'Thứ 2' : 'Monday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Tue')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === 'vi' ? 'Thứ 3' : 'Tuesday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Wed')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === 'vi' ? 'Thứ 4' : 'Wednesday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Thu')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === 'vi' ? 'Thứ 5' : 'Thursday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Fri')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === 'vi' ? 'Thứ 6' : 'Friday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Sat')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === 'vi' ? 'Thứ 7' : 'Saturday'}
                    </span>
                  </div>
                  <div className="quick-action-item" onClick={() => this.handleSelectWeekday('Sun')}>
                    <span className="action-icon">📅</span>
                    <span className="action-text">
                      {language === 'vi' ? 'Chủ nhật' : 'Sunday'}
                    </span>
                  </div>
                </div>
                <div className="calendar-container">
                  <div className="calendar-header">
                    <button className="cal-nav" onClick={this.prevMonth}>&lt;</button>
                    <div className="cal-title">{this.state.calendarMonth.format("MMMM")} <span className="cal-year">{this.state.calendarMonth.format("YYYY")}</span></div>
                    <button className="cal-nav" onClick={this.nextMonth}>&gt;</button>
                  </div>
                  <div className="calendar-weekdays">
                    {['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','CN'].map((d, i) => (
                      <div key={i} className="calendar-weekday">{d}</div>
                    ))}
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
                        const isSelected = this.state.currentDate && d.isSame(moment(this.state.currentDate), 'day');
                        const dayKey = d.format('YYYY-MM-DD');
                        const bookingInfo = this.state.bookingDates[dayKey];
                        const hasAny = bookingInfo && bookingInfo.hasAny;
                        const hasUnconfirmed = bookingInfo && bookingInfo.hasUnconfirmed;

                        return (
                          <div
                            key={idx}
                            className={
                              "calendar-day " +
                              (isCurrentMonth ? '' : 'calendar-day--muted') +
                              (isToday ? ' calendar-day--today' : '') +
                              (isSelected ? ' calendar-day--selected' : '') +
                              (hasUnconfirmed ? ' calendar-day--unconfirmed' : (hasAny ? ' calendar-day--has' : ''))
                            }
                            onClick={() => this.selectDate(d)}
                          >
                            <div className="calendar-day-number">{d.date()}</div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>

              {/* Only show the patient table after a date has been selected */}
              {this.state.currentDate ? (
                <div className="table-section">
                  <div className="table-manage-patient">
                  <div className="table-header">
                    <div className="table-title">
                      <h3>
                        {language === 'vi' 
                          ? `Danh sách lịch hẹn ngày ${moment(this.state.currentDate).format('DD/MM/YYYY')}`
                          : `Appointments for ${moment(this.state.currentDate).format('DD/MM/YYYY')}`
                        }
                      </h3>
                      <span className="table-subtitle">
                        {dataPatient.length} {language === 'vi' ? 'lịch hẹn' : 'appointments'}
                      </span>
                    </div>
                    <div className="table-actions">
                      <button className="btn-refresh" onClick={this.getDataPatient}>
                        🔄 {language === 'vi' ? 'Làm mới' : 'Refresh'}
                      </button>
                    </div>
                  </div>
                  <table>
                    <tbody>
                      <tr>
                        <th>#</th>
                        <th>
                          <FormattedMessage id={"manage-patient.examination-time"} />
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
                          <FormattedMessage id={"manage-patient.doctor"} />
                        </th>
                        <th>
                          <FormattedMessage id={"manage-patient.reason"} />
                        </th>
                        <th>
                          <FormattedMessage id={"manage-patient.status"} />
                        </th>
                        <th>
                          <FormattedMessage id={"manage-patient.actions"} />
                        </th>
                      </tr>
                      {dataPatient && dataPatient.length > 0 ? (
                        dataPatient.map((item, index) => {
                          let time =
                            language === LANGUAGES.VI
                              ? item.timeTypeDataPatient.valueVi +
                                " - " +
                                moment(+item.date).format("DD-MM-YYYY")
                              : item.timeTypeDataPatient.valueEn +
                                " - " +
                                moment(+item.date).format("DD-MM-YYYY");
                          let gender =
                            language === LANGUAGES.VI
                              ? item.patientGender === "M"
                                ? "Nam"
                                : "Nữ"
                              : item.patientGender === "M"
                              ? "Male"
                              : "Female";
                          let status =
                            item.statusId === "S1"
                              ? language === LANGUAGES.VI
                                ? "Chưa xác nhận"
                                : "Unconfirmed"
                              : language === LANGUAGES.VI
                              ? "Đang chờ khám"
                              : "Waiting for review";
                          
                          let statusClass = item.statusId === "S1" ? "status-unconfirmed" : "status-confirmed";

                          return (
                            <tr key={index}>
                              <td>{index + 1}</td>
                              <td>{time}</td>
                              <td>{item?.patientName}</td>
                              <td>{item?.patientAddress}</td>
                              <td>
                                {item?.patientPhoneNumber ? item?.patientPhoneNumber : ""}
                              </td>
                              <td>{gender}</td>
                              <td>
                                {item?.doctorData?.lastName} {item?.doctorData?.firstName}
                              </td>
                              <td>{item.patientReason}</td>
                              <td>
                                <span className={`status-badge ${statusClass}`}>
                                  {status}
                                </span>
                              </td>
                              <td>
                                {item.statusId === "S1" ? (
                                  <>
                                    <button
                                      className="btn btn-primary mx-1"
                                      onClick={() => this.handleBtnConfirm(item)}
                                    >
                                      <FormattedMessage id={"manage-patient-user.confirm"} />
                                    </button>
                                    <button
                                      className="btn btn-danger mx-1"
                                      onClick={() => this.handleBtnCancel(item)}
                                    >
                                      <FormattedMessage id={"manage-patient-user.cancel"} />
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    className="btn btn-warning mx-1"
                                    onClick={() => this.handleUpdateBooking(item)}
                                    style={{
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    }}
                                  >
                                    <FormattedMessage id={"manage-patient-user.update"} />
                                  </button>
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
                  <div className="table-footer">
                    <div className="table-info">
                      <span className="info-text">
                        {language === 'vi' 
                          ? `Hiển thị ${dataPatient.length} lịch hẹn`
                          : `Showing ${dataPatient.length} appointments`
                        }
                      </span>
                    </div>
                    <div className="table-legend">
                      <div className="legend-item">
                        <span className="legend-dot unconfirmed"></span>
                        <span className="legend-text">
                          {language === 'vi' ? 'Chưa xác nhận' : 'Unconfirmed'}
                        </span>
                      </div>
                      <div className="legend-item">
                        <span className="legend-dot confirmed"></span>
                        <span className="legend-text">
                          {language === 'vi' ? 'Đã xác nhận' : 'Confirmed'}
                        </span>
                      </div>
                    </div>
                  </div>
                  </div>
                </div>
              ) : (
                <div className="table-section">
                  <div className="no-date-selected">
                  <div className="empty-state">
                    <div className="empty-icon">📅</div>
                    <h3 className="empty-title">
                      {language === 'vi' 
                        ? 'Chọn ngày để xem lịch hẹn'
                        : 'Select a date to view appointments'
                      }
                    </h3>
                    <p className="empty-description">
                      {language === 'vi' 
                        ? 'Nhấp vào một ngày trong lịch để xem danh sách lịch hẹn'
                        : 'Click on a date in the calendar to view the appointment list'
                      }
                    </p>
                  </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          {this.state.isOpenRemedyModal && (
            <UpdateBookingModal
              isOpen={this.state.isOpenRemedyModal}
              toggleModal={() => this.setState({ isOpenRemedyModal: false })}
              bookingData={this.state.dataModal} // Pass bookingData
              onUpdateSuccess={this.getDataPatient} // Reload data after update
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

const mapDispatchToProps = (dispatch) => {
  return {};
};

export default withRouter(connect(mapStateToProps, mapDispatchToProps)(ManageBooking));
