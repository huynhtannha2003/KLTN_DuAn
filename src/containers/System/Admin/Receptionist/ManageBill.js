import React, { Component } from "react";
import { connect } from "react-redux";
import {
  getAllHistory,
  postSendRemedy,
} from "../../../../services/userService";
import { checkVnpayPaymentStatus } from "../../../../services/vnpayService";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import ClimbingBoxLoader from "react-spinners/ClimbingBoxLoader";
import PaymentModalSimple from "./PaymentModalSimple";
import { formatCurrency } from "../../../../utils/formatCurrency";

class ManageBill extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dataHistories: [],
      filteredHistories: [], // Danh sách đã lọc
      isShowLoading: false,
      isPaymentModalOpen: false,
      selectedHistory: null,
      // id of the history currently being processed / payment modal opened for
      processingPaymentId: null,
      searchKeyword: "", // Từ khóa tìm kiếm
    };
  }
  handleSearch = () => {
    const { dataHistories, searchKeyword } = this.state;

    if (!searchKeyword.trim()) {
      this.setState({ filteredHistories: dataHistories });
      return;
    }

    const keyword = searchKeyword.toLowerCase();

    const filteredHistories = dataHistories.filter((item) => {
      const patientName = `${
        item.bookingData?.patientName || ""
      }`.toLowerCase();
      const phoneNumber = `${
        item.bookingData?.patientPhoneNumber || ""
      }`.toLowerCase();
      return patientName.includes(keyword) || phoneNumber.includes(keyword);
    });

    this.setState({ filteredHistories });
  };
  async componentDidMount() {
    await this.getAllHistories();
    const { dataHistories, searchKeyword } = this.state;
    this.setState({ filteredHistories: dataHistories });
    
    // Xử lý VNPay callback
    this.handleVNPayCallback();
  }

  handleVNPayCallback = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const vnpayStatus = urlParams.get('vnpay');
    const message = urlParams.get('message');
    const historyId = urlParams.get('historyId');

    if (vnpayStatus === 'success') {
      toast.success(decodeURIComponent(message || 'Thanh toán VNPay thành công!'));
      
      // Cập nhật trạng thái thanh toán trong danh sách
      if (historyId) {
        this.setState(prevState => ({
          dataHistories: prevState.dataHistories.map(item =>
            item.id.toString() === historyId.toString()
              ? { ...item, paymentStatus: true, paymentMethod: 'VNPay' }
              : item
          ),
          filteredHistories: prevState.filteredHistories.map(item =>
            item.id.toString() === historyId.toString()
              ? { ...item, paymentStatus: true, paymentMethod: 'VNPay' }
              : item
          )
        }));
      }
      
      // Xóa query parameters khỏi URL
      this.clearUrlParams();
    } else if (vnpayStatus === 'failed') {
      toast.error(decodeURIComponent(message || 'Thanh toán VNPay thất bại!'));
      
      // Xóa query parameters khỏi URL
      this.clearUrlParams();
    }
  };

  clearUrlParams = () => {
    // Xóa query parameters khỏi URL mà không reload trang
    const url = new URL(window.location);
    url.searchParams.delete('vnpay');
    url.searchParams.delete('message');
    url.searchParams.delete('historyId');
    url.searchParams.delete('code');
    window.history.replaceState({}, document.title, url.pathname);
  };

  getAllHistories = async () => {
    this.setState({ isShowLoading: true });
    try {
      let res = await getAllHistory();
      if (res && res.errCode === 0) {
        // Đồng bộ dataHistories và filteredHistories
        this.setState({
          dataHistories: res.data,
          filteredHistories: res.data, // Đặt lại filteredHistories
        });
      } else {
        toast.error("Không thể tải dữ liệu hóa đơn!");
      }
    } catch (error) {
      console.error("Error fetching histories:", error);
      toast.error("Lỗi khi tải dữ liệu!");
    } finally {
      this.setState({ isShowLoading: false });
    }
  };

  handlePayment = (history) => {
    // Debug history object structure
    console.log("🔍 History object for payment:", {
      history: history,
      id: history?.id,
      totalFee: history?.totalFee,
      bookingData: history?.bookingData,
      keys: Object.keys(history || {})
    });
    
    // prevent multiple clicks by marking this history as processing
    this.setState({ isPaymentModalOpen: true, selectedHistory: history, processingPaymentId: history.id });
  };
  convertBufferToBase64 = (bufferArray) => {
    if (!bufferArray || bufferArray.length === 0) {
      console.warn("Invalid buffer array:", bufferArray);
      return ""; // Trả về chuỗi rỗng nếu buffer không hợp lệ
    }
    const imageBase64 = new Buffer(bufferArray, "base64").toString("binary");
    return imageBase64;
  };
  handleConfirmPayment = async (paymentMethod) => {
    const { selectedHistory } = this.state;
    if (!selectedHistory) return;

    const requestData = {
      email: selectedHistory.patientData?.email,
      doctorId: selectedHistory.doctorId,
      patientId: selectedHistory.patientId,
      bookingId: selectedHistory.bookingId,
      timeType: selectedHistory.timeType,
      language: this.props.language,
      patientName: `${selectedHistory.patientData?.firstName} ${selectedHistory.patientData?.lastName}`,
      specialtyId: selectedHistory.specialtyId,
      imgBase64: this.convertBufferToBase64(selectedHistory.files),
      totalCost: selectedHistory.totalFee,
      paymentMethod, // Gửi hình thức thanh toán
      historyId: selectedHistory.id, // ID của lịch sử để cập nhật trạng thái
    };

    try {
      let res = await postSendRemedy(requestData);

      if (res && res.errCode === 0) {
        toast.success("Thanh toán thành công!");
        this.setState((prevState) => ({
          dataHistories: prevState.dataHistories.map((item) =>
            item.id === selectedHistory.id
              ? { ...item, paymentStatus: true, paymentMethod }
              : item
          ),
          isPaymentModalOpen: false,
          selectedHistory: null,
          processingPaymentId: null,
        }), () => {
          // reload page to reflect latest invoice/payment state
          setTimeout(() => window.location.reload(), 800);
        });
      } else {
        toast.error("Thanh toán thất bại!");
        // clear processing lock so user can retry
        this.setState({ processingPaymentId: null });
      }
    } catch (error) {
      console.error("Error updating payment status:", error);
      toast.error("Lỗi khi thanh toán!");
      // clear processing lock on error so user can retry
      this.setState({ processingPaymentId: null });
    }
  };



  // Close payment modal and clear processing lock
  closePaymentModal = () => {
    this.setState({ isPaymentModalOpen: false, selectedHistory: null, processingPaymentId: null });
  };
  handlePrintBill = (history) => {
    if (!history.files) {
      toast.info("Bác sĩ chưa tạo đơn điều trị cho bệnh nhân này!");
      return;
    }

    // Chuyển đổi files từ buffer sang base64
    const imageBase64 = this.convertBufferToBase64(history.files);

    // Tạo một thẻ <a> để tải hình ảnh xuống
    const link = document.createElement("a");
    link.href = imageBase64;
    link.download = `HoaDon_${history.patientData?.lastName || ""}_${
      history.patientData?.firstName || ""
    }.jpg`; // Đặt tên tệp
    link.click(); // Kích hoạt hành động tải xuống
  };

  render() {
    const { filteredHistories, isShowLoading, isPaymentModalOpen } = this.state;

    return (
      <LoadingOverlay
        active={isShowLoading}
        spinner={<ClimbingBoxLoader color={"#86e7d4"} size={15} />}
      >
        <div
          style={{
            padding: "20px",
            backgroundColor: "#f9f9f9",
            borderRadius: "10px",
          }}
        >
          <h3 style={{ textAlign: "center", marginBottom: "20px" }}>
            Quản lý hóa đơn
          </h3>
          <div style={{ marginBottom: "20px" }}>
            <input
              type="text"
              style={{
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "5px",
                width: "300px",
                marginRight: "10px",
              }}
              placeholder="Tìm kiếm theo tên hoặc số điện thoại..."
              value={this.state.searchKeyword}
              onChange={(e) => this.setState({ searchKeyword: e.target.value })}
            />
            <button
              style={{
                padding: "10px 20px",
                backgroundColor: "#007bff",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                marginRight: "10px",
              }}
              onClick={this.handleSearch}
            >
              Tìm kiếm
            </button>

          </div>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "20px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f2f2f2", textAlign: "left" }}>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>#</th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Bệnh nhân
                </th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Số điện thoại
                </th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Email
                </th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Bác sĩ
                </th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Dịch vụ
                </th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Tổng phí
                </th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Thanh toán
                </th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredHistories.map((item, index) => (
                <tr key={index}>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {index + 1}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {item.bookingData?.patientName || "N/A"}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {item.bookingData?.patientPhoneNumber || "N/A"}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {item.patientData?.email || "N/A"}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {item.doctorDataHistory?.firstName || "N/A"}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {item.specialtyDataHistory?.name || "N/A"}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {formatCurrency(item.totalFee) || "0đ"}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {item.paymentStatus ? (
                      <span style={{ 
                        color: "#28a745", 
                        fontWeight: "bold",
                        backgroundColor: "#d4edda",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        border: "1px solid #c3e6cb",
                        fontSize: "12px",
                        display: "inline-flex",
                        alignItems: "center"
                      }}>
                        <i className="fas fa-check-circle" style={{marginRight: "5px"}}></i>
                        Đã thanh toán
                        {item.paymentMethod && (
                          <span style={{marginLeft: "5px", fontSize: "11px", opacity: 0.8}}>
                            ({item.paymentMethod})
                          </span>
                        )}
                      </span>
                    ) : (
                      <button
                        style={{
                          background: "linear-gradient(135deg, #ff9800 0%, #f57c00 100%)",
                          color: "#fff",
                          padding: "8px 16px",
                          border: "none",
                          borderRadius: "8px",
                          cursor: this.state.processingPaymentId === item.id ? 'not-allowed' : 'pointer',
                          opacity: this.state.processingPaymentId === item.id ? 0.6 : 1,
                          fontSize: "13px",
                          fontWeight: "600",
                          display: "inline-flex",
                          alignItems: "center",
                          transition: "all 0.3s ease",
                          boxShadow: "0 2px 4px rgba(255, 152, 0, 0.3)"
                        }}
                        onClick={() => this.handlePayment(item)}
                        disabled={this.state.processingPaymentId === item.id}
                        onMouseOver={(e) => {
                          if (!this.state.processingPaymentId) {
                            e.target.style.transform = "translateY(-2px)";
                            e.target.style.boxShadow = "0 4px 8px rgba(255, 152, 0, 0.4)";
                          }
                        }}
                        onMouseOut={(e) => {
                          e.target.style.transform = "translateY(0)";
                          e.target.style.boxShadow = "0 2px 4px rgba(255, 152, 0, 0.3)";
                        }}
                      >
                        {this.state.processingPaymentId === item.id ? (
                          <>
                            <i className="fas fa-spinner fa-spin" style={{marginRight: "5px"}}></i>
                            Đang xử lý...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-credit-card" style={{marginRight: "5px"}}></i>
                            Thanh toán
                          </>
                        )}
                      </button>
                    )}
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    <button
                      style={{
                        background: "linear-gradient(135deg, #007bff 0%, #0056b3 100%)",
                        color: "#fff",
                        padding: "8px 16px",
                        border: "none",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: "600",
                        display: "inline-flex",
                        alignItems: "center",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 4px rgba(0, 123, 255, 0.3)"
                      }}
                      onClick={() => this.handlePrintBill(item)}
                      onMouseOver={(e) => {
                        e.target.style.transform = "translateY(-2px)";
                        e.target.style.boxShadow = "0 4px 8px rgba(0, 123, 255, 0.4)";
                      }}
                      onMouseOut={(e) => {
                        e.target.style.transform = "translateY(0)";
                        e.target.style.boxShadow = "0 2px 4px rgba(0, 123, 255, 0.3)";
                      }}
                    >
                      <i className="fas fa-print" style={{marginRight: "5px"}}></i>
                      In hóa đơn
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <PaymentModalSimple
            isOpen={isPaymentModalOpen}
            toggle={this.closePaymentModal}
            onConfirm={this.handleConfirmPayment}
            selectedHistory={this.state.selectedHistory}
          />
        </div>
      </LoadingOverlay>
    );
  }
}

export default connect()(ManageBill);
