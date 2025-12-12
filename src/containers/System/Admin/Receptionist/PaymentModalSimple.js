import React, { Component } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from "reactstrap";
import { toast } from "react-toastify";
import { createVnpayPaymentUrl } from "../../../../services/vnpayService";

class PaymentModalSimple extends Component {
  constructor(props) {
    super(props);
    this.state = {
      paymentMethod: "Tiền mặt",
      isProcessing: false,
    };
  }

  handleChange = (event) => {
    this.setState({ paymentMethod: event.target.value });
  };

  handleConfirm = async () => {
    const { paymentMethod } = this.state;
    const { selectedHistory } = this.props;

    if (paymentMethod === "VNPay") {
      await this.handleVNPayPayment();
    } else {
      this.props.onConfirm(paymentMethod);
    }
  };

  // Handle real VNPay payment
  handleVNPayPayment = async () => {
    const { selectedHistory } = this.props;
    
    if (!selectedHistory) {
      toast.error("Không tìm thấy thông tin hóa đơn!");
      return;
    }

    this.setState({ isProcessing: true });

    try {
      console.log("🔄 Creating VNPay payment URL...");
      
      const vnpayData = {
        historyId: selectedHistory.id,
        amount: selectedHistory.totalFee,
        orderInfo: `Thanh toan kham benh - ${selectedHistory.bookingData?.patientName || 'Benh nhan'}`,
        patientName: selectedHistory.bookingData?.patientName || 'Benh nhan',
        patientEmail: selectedHistory.patientData?.email || 'patient@example.com'
      };

      console.log("📤 VNPay request data:", vnpayData);

      const response = await createVnpayPaymentUrl(vnpayData);
      
      console.log("📥 VNPay response:", response);

      if (response.data && response.data.errCode === 0) {
        const paymentUrl = response.data.data.paymentUrl;
        
        console.log("✅ VNPay URL created:", paymentUrl);
        toast.success("Đang chuyển hướng đến VNPay...");
        
        // Đóng modal trước khi redirect
        this.props.toggle();
        
        // Redirect to VNPay - sau khi thanh toán sẽ tự động quay về ManageBill
        setTimeout(() => {
          window.location.href = paymentUrl;
        }, 1000);
      } else {
        console.error("❌ VNPay error:", response.data);
        toast.error(response.data?.errMessage || "Không thể tạo URL thanh toán VNPay!");
      }
    } catch (error) {
      console.error("❌ VNPay payment error:", error);
      toast.error("Lỗi khi tạo thanh toán VNPay: " + (error.response?.data?.errMessage || error.message));
    } finally {
      this.setState({ isProcessing: false });
    }
  };



  render() {
    const { isOpen, toggle, selectedHistory } = this.props;
    const { isProcessing } = this.state;

    return (
      <>
        <Modal isOpen={isOpen} toggle={toggle}>
          <ModalHeader toggle={toggle}>
            💳 Chọn hình thức thanh toán
          </ModalHeader>
          <ModalBody>
            {selectedHistory && (
              <div className="mb-3 p-3" style={{backgroundColor: '#f8f9fa', borderRadius: '8px'}}>
                <h6>📋 Thông tin thanh toán:</h6>
                <p><strong>Bệnh nhân:</strong> {selectedHistory.bookingData?.patientName || 'N/A'}</p>
                <p><strong>Tổng tiền:</strong> 
                  <span style={{color: '#28a745', fontWeight: 'bold'}}>
                    {selectedHistory.totalFee?.toLocaleString()} VND
                  </span>
                </p>
              </div>
            )}
            
            <div className="alert alert-info">
              🏦 <strong>Thông tin test VNPay:</strong><br/>
              Ngân hàng NCB: 9704198526191432198 | NGUYEN VAN A | 07/15 | 123456
            </div>
            
            <h6>💰 Phương thức thanh toán:</h6>
            
            <div className="form-check mb-3">
              <input
                type="radio"
                name="paymentMethod"
                value="Tiền mặt"
                id="cash"
                onChange={this.handleChange}
                defaultChecked
              />
              <label htmlFor="cash">💵 Tiền mặt (Khuyến khích)</label>
            </div>
            
            <div className="form-check mb-3">
              <input
                type="radio"
                name="paymentMethod"
                value="VNPay"
                id="vnpay"
                onChange={this.handleChange}
              />
              <label htmlFor="vnpay">💳 VNPay</label>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" onClick={this.handleConfirm} disabled={isProcessing}>
              {isProcessing ? "Đang xử lý..." : "Xác nhận thanh toán"}
            </Button>
            <Button color="secondary" onClick={toggle}>
              Hủy
            </Button>
          </ModalFooter>
        </Modal>


      </>
    );
  }
}

export default PaymentModalSimple;