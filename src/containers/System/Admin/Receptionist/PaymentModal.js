import React, { Component } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from "reactstrap";
import { createVnpayPaymentUrl, checkVnpayPaymentStatus } from "../../../../services/vnpayService";
import { toast } from "react-toastify";

class PaymentModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      paymentMethod: "Tiền mặt", // Mặc định chọn tiền mặt
      isProcessing: false,
      vnpayError: false, // Track VNPay error state
    };
  }

  handleChange = (event) => {
    this.setState({ paymentMethod: event.target.value });
  };

  handleConfirm = async () => {
    const { paymentMethod } = this.state;
    const { selectedHistory } = this.props;

    if (!paymentMethod) {
      toast.error("Vui lòng chọn hình thức thanh toán!");
      return;
    }

    // Nếu chọn VNPay, xử lý riêng
    if (paymentMethod === "VNPay") {
      await this.handleVnpayPayment();
    } else {
      // Các phương thức khác (giữ nguyên logic cũ)
      this.props.onConfirm(paymentMethod);
    }
  };

  handleVnpayPayment = async () => {
    const { selectedHistory } = this.props;

    if (!selectedHistory) {
      toast.error("Không tìm thấy thông tin hóa đơn!");
      return;
    }

    this.setState({ isProcessing: true, vnpayError: false });

    try {
      toast.info("🏦 Đang tạo liên kết thanh toán VNPay với ngân hàng ảo...", { autoClose: 3000 });
      
      // Debug selectedHistory object
      console.log("🔍 VNPay Debug - selectedHistory:", selectedHistory);
      console.log("🔍 VNPay Debug - type:", typeof selectedHistory);
      console.log("🔍 VNPay Debug - keys:", selectedHistory ? Object.keys(selectedHistory) : 'null');

      // Simple validation first
      if (!selectedHistory) {
        toast.error("❌ Không có thông tin hóa đơn!");
        this.setState({ vnpayError: true });
        return;
      }

      // Check if it's an array (common mistake)
      if (Array.isArray(selectedHistory)) {
        toast.error("❌ Dữ liệu hóa đơn không đúng định dạng!");
        this.setState({ vnpayError: true });
        return;
      }

      const historyId = selectedHistory.id;
      const totalFee = selectedHistory.totalFee;

      console.log("📋 Extracted data:", { historyId, totalFee });

      if (!historyId) {
        toast.error("❌ Không tìm thấy ID hóa đơn!");
        this.setState({ vnpayError: true });
        return;
      }

      if (!totalFee || totalFee <= 0) {
        toast.error("❌ Số tiền không hợp lệ!");
        this.setState({ vnpayError: true });
        return;
      }

      // Prepare payment data with extracted values
      const paymentData = {
        historyId: historyId,
        amount: totalFee,
        orderInfo: `Thanh toan kham benh - ${selectedHistory.bookingData?.patientName || 'Patient'}`,
        patientName: selectedHistory.bookingData?.patientName || 'Patient',
        patientEmail: selectedHistory.bookingData?.patientEmail || 'patient@example.com'
      };

      console.log("✅ Creating VNPay payment with validated data:", paymentData);

      // Call VNPay service to create payment URL
      console.log("📤 Calling VNPay API with data:", paymentData);
      
      let response, result;
      
      try {
        response = await createVnpayPaymentUrl(paymentData);
        console.log("� Raw  response:", response);
        
        if (!response || !response.data) {
          throw new Error("Invalid response from VNPay API");
        }
        
        result = response.data;
        console.log("📋 Parsed result:", result);
        
      } catch (apiError) {
        console.error("❌ VNPay API Error:", apiError);
        throw new Error(`API Error: ${apiError.message}`);
      }

      if (result.errCode === 0 && result.data?.paymentUrl) {
        // Reset error state
        this.setState({ vnpayError: false });
        
        toast.success("✅ Tạo liên kết VNPay thành công!", { autoClose: 2000 });
        
        // Show bank info immediately
        toast.info(`🏦 Thông tin ngân hàng ảo NCB:
        • Số thẻ: 9704198526191432198
        • Tên: NGUYEN VAN A  
        • Ngày: 07/15 | Mật khẩu: 123456`, { 
          autoClose: 8000,
          position: "top-right"
        });

        // Open VNPay payment page immediately
        setTimeout(() => {
          const paymentWindow = window.open(result.data.paymentUrl, 'vnpay_payment', 'width=900,height=700,scrollbars=yes,resizable=yes');
          
          if (!paymentWindow) {
            toast.error("❌ Popup bị chặn! Vui lòng cho phép popup và thử lại");
            this.setState({ vnpayError: true });
            return;
          }
          
          toast.success("🚀 Đã mở cửa sổ VNPay! Vui lòng thanh toán", {
            autoClose: 3000
          });
          
          // Show return instruction
          setTimeout(() => {
            toast.info("💡 Sau khi thanh toán, click 'Kiểm tra TT' để cập nhật kết quả", {
              autoClose: 8000,
              position: "bottom-right"
            });
          }, 2000);
        }, 500);

      } else {
        console.error("VNPay error:", result);
        this.setState({ vnpayError: true });
        
        // Show specific error messages with more details
        let errorMsg = "Lỗi không xác định";
        let debugInfo = "";
        
        if (result.errCode === 1) {
          errorMsg = "Dữ liệu không hợp lệ";
          debugInfo = "Kiểm tra historyId, amount, orderInfo";
        } else if (result.errCode === 2) {
          errorMsg = "Không tìm thấy hóa đơn";
          debugInfo = `History ID: ${paymentData.historyId}`;
        } else if (result.errCode === 3) {
          errorMsg = "Hóa đơn đã được thanh toán";
          debugInfo = "Hóa đơn này đã thanh toán rồi";
        } else if (result.errMessage) {
          errorMsg = result.errMessage;
        }
        
        toast.error(`❌ VNPay: ${errorMsg}`);
        if (debugInfo) {
          console.log("🔍 Debug info:", debugInfo);
          toast.info(`🔍 ${debugInfo}`, { autoClose: 3000 });
        }
        
        toast.warning("💡 Click 'Test' để kiểm tra hoặc chọn tiền mặt", {
          autoClose: 5000
        });
      }
      
    } catch (error) {
      console.error("❌ VNPay Error Details:", {
        message: error.message,
        stack: error.stack,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        name: error.name
      });
      
      this.setState({ vnpayError: true });
      
      // Specific error handling
      if (error.message.includes("Network Error")) {
        toast.error("❌ Lỗi mạng - Backend không chạy?");
      } else if (error.response?.status === 404) {
        toast.error("❌ API VNPay không tìm thấy");
      } else if (error.response?.status >= 500) {
        toast.error("❌ Lỗi server backend");
      } else if (error.message.includes("API Error")) {
        toast.error("❌ Lỗi VNPay API");
      } else {
        toast.error(`❌ Lỗi: ${error.message}`);
      }
      
      // Show debug info for development
      console.log("🔧 Debug: Check if backend is running on port 8080");
      console.log("🔧 Debug: Check VNPay service configuration");
      
    } finally {
      this.setState({ isProcessing: false });
    }
  };

  testVnpayConfig = async () => {
    try {
      toast.info("🔧 Testing backend connection...");
      
      // Test basic backend connection first
      const healthResponse = await fetch('/api/vnpay/test-config');
      
      if (!healthResponse.ok) {
        throw new Error(`Backend error: ${healthResponse.status}`);
      }
      
      const result = await healthResponse.json();
      console.log("Backend test result:", result);
      
      if (result.success) {
        toast.success("✅ Backend OK!");
        
        // Now test with real data
        const { selectedHistory } = this.props;
        if (selectedHistory && selectedHistory.id) {
          toast.info("🧪 Testing with real data...");
          
          const testData = {
            historyId: selectedHistory.id,
            amount: selectedHistory.totalFee || 100000,
            orderInfo: 'Test payment',
            patientName: 'Test',
            patientEmail: 'test@test.com'
          };
          
          console.log("Testing with:", testData);
          
          const testResponse = await fetch('/api/vnpay/create-payment-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
          });
          
          const testResult = await testResponse.json();
          console.log("Real test result:", testResult);
          
          if (testResult.errCode === 0) {
            toast.success("🎯 Real data test OK!");
          } else {
            toast.error(`❌ Real test failed: ${testResult.errMessage}`);
          }
        }
      } else {
        toast.error(`❌ Backend test failed: ${result.error}`);
      }
    } catch (error) {
      console.error("Test error:", error);
      toast.error(`❌ Connection failed: ${error.message}`);
    }
  };

  checkPaymentStatus = async () => {
    const { selectedHistory } = this.props;
    
    if (!selectedHistory) {
      toast.error("Không tìm thấy thông tin hóa đơn!");
      return;
    }

    try {
      toast.info("🔍 Đang kiểm tra trạng thái thanh toán...");
      
      const response = await checkVnpayPaymentStatus(selectedHistory.id);
      const result = response.data;
      
      if (result.errCode === 0) {
        const { paymentStatus, paymentMethod, totalFee } = result.data;
        
        if (paymentStatus) {
          toast.success(`🎉 Thanh toán thành công qua ${paymentMethod}!`);
          toast.info(`💰 Số tiền: ${totalFee?.toLocaleString()} VND`, { autoClose: 3000 });
          
          // Auto refresh and close modal
          setTimeout(() => {
            if (this.props.onPaymentSuccess) {
              this.props.onPaymentSuccess();
            }
            this.props.toggle(); // Close modal
            
            // Reload page data
            window.location.reload();
          }, 2000);
        } else {
          toast.warning("⏳ Chưa thanh toán. Vui lòng hoàn tất trên VNPay");
        }
      } else {
        toast.error(`❌ ${result.errMessage}`);
      }
    } catch (error) {
      console.error("Check payment status error:", error);
      toast.error("Không thể kiểm tra trạng thái thanh toán");
    }
  };

  render() {
    const { isOpen, toggle, selectedHistory } = this.props;
    const { isProcessing, vnpayError, paymentMethod } = this.state;

    return (
      <Modal isOpen={isOpen} toggle={toggle}>
        <ModalHeader toggle={toggle}>
          <i className="fas fa-credit-card"></i> Chọn hình thức thanh toán
        </ModalHeader>
        <ModalBody>
          {selectedHistory && (
            <div className="patient-info mb-3 p-3" style={{backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px solid #e9ecef'}}>
              <h6 style={{color: '#495057', marginBottom: '10px'}}>
                <i className="fas fa-user"></i> Thông tin thanh toán:
              </h6>
              <p style={{margin: '5px 0', fontSize: '14px'}}>
                <strong>Bệnh nhân:</strong> {selectedHistory.bookingData?.patientName || 'N/A'}
              </p>
              <p style={{margin: '5px 0', fontSize: '14px'}}>
                <strong>Tổng tiền:</strong> 
                <span style={{color: '#28a745', fontWeight: 'bold', fontSize: '16px'}}>
                  {selectedHistory.totalFee ? selectedHistory.totalFee.toLocaleString() : '0'} VND
                </span>
              </p>
            </div>
          )}
          
          <div className="alert alert-success" style={{
            backgroundColor: '#d4edda',
            border: '1px solid #c3e6cb',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '15px',
            fontSize: '13px'
          }}>
            <i className="fas fa-check-circle" style={{color: '#155724', marginRight: '8px'}}></i>
            <strong>Khuyến khích:</strong> Sử dụng <strong>tiền mặt</strong> để thanh toán nhanh chóng và đáng tin cậy nhất.
          </div>
          
          <div className="alert alert-warning" style={{
            backgroundColor: '#fff3cd',
            border: '1px solid #ffeaa7',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '15px',
            fontSize: '12px'
          }}>
            <i className="fas fa-university" style={{color: '#856404', marginRight: '8px'}}></i>
            <strong>🏦 Thông tin ngân hàng ảo VNPay (NCB) - Chỉ dành cho test:</strong><br/>
            <div style={{marginTop: '8px', fontFamily: 'monospace', backgroundColor: '#f8f9fa', padding: '8px', borderRadius: '4px'}}>
              <div><strong>Số thẻ:</strong> 9704198526191432198</div>
              <div><strong>Tên:</strong> NGUYEN VAN A</div>
              <div><strong>Ngày:</strong> 07/15 | <strong>Mật khẩu:</strong> 123456</div>
            </div>
            <small style={{color: '#856404', fontStyle: 'italic'}}>
              * VNPay sandbox có thể không ổn định. Nếu lỗi, vui lòng thử lại hoặc chọn tiền mặt.
            </small>
          </div>
          
          <h6 style={{marginBottom: '15px', color: '#495057'}}>
            <i className="fas fa-hand-holding-usd"></i> Phương thức thanh toán:
          </h6>
          
          <div className="payment-methods">
            {/* Tiền mặt - Phương thức chính */}
            <div 
              className="form-check mb-3 p-3 payment-option" 
              style={{
                border: '2px solid #28a745', 
                borderRadius: '8px', 
                backgroundColor: '#f8fff9',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                position: 'relative'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = '#1e7e34';
                e.currentTarget.style.backgroundColor = '#e8f5e8';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(40, 167, 69, 0.3)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = '#28a745';
                e.currentTarget.style.backgroundColor = '#f8fff9';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              onClick={() => {
                const input = document.getElementById('cash');
                input.checked = true;
                this.setState({paymentMethod: 'Tiền mặt'});
              }}
            >
              <div style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                background: 'linear-gradient(135deg, #28a745, #20c997)',
                color: 'white',
                fontSize: '10px',
                padding: '2px 6px',
                borderRadius: '10px',
                fontWeight: 'bold'
              }}>
                KHUYẾN KHÍCH
              </div>
              <input
                className="form-check-input"
                type="radio"
                name="paymentMethod"
                value="Tiền mặt"
                id="cash"
                onChange={this.handleChange}
                style={{marginTop: '8px'}}
                defaultChecked
              />
              <label className="form-check-label" htmlFor="cash" style={{cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
                <span style={{fontSize: '28px', marginRight: '12px'}}>💵</span>
                <div>
                  <strong style={{color: '#28a745', fontSize: '16px'}}>Tiền mặt</strong>
                  <div style={{fontSize: '13px', color: '#6c757d', marginTop: '2px'}}>Thanh toán trực tiếp tại quầy</div>
                  <div style={{fontSize: '11px', color: '#28a745', fontWeight: 'bold', marginTop: '4px'}}>
                    ✓ Nhanh chóng ✓ Đáng tin cậy ✓ Không phí ✓ Bảo mật
                  </div>
                </div>
              </label>
            </div>
            
            {/* VNPay - Phương thức phụ */}
            <div 
              className="form-check mb-3 p-3 payment-option vnpay-option" 
              style={{
                border: '2px solid #007bff', 
                borderRadius: '8px', 
                backgroundColor: '#f8f9ff', 
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = '#0056b3';
                e.currentTarget.style.backgroundColor = '#e7f3ff';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 123, 255, 0.3)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = '#007bff';
                e.currentTarget.style.backgroundColor = '#f8f9ff';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              onClick={() => {
                const input = document.getElementById('vnpay');
                input.checked = true;
                this.setState({paymentMethod: 'VNPay'});
              }}
            >
              <div style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                background: 'linear-gradient(135deg, #007bff, #0056b3)',
                color: 'white',
                fontSize: '10px',
                padding: '2px 6px',
                borderRadius: '10px',
                fontWeight: 'bold'
              }}>
                NGÂN HÀNG ẢO
              </div>
              <input
                className="form-check-input"
                type="radio"
                name="paymentMethod"
                value="VNPay"
                id="vnpay"
                onChange={this.handleChange}
                style={{marginTop: '8px'}}
              />
              <label className="form-check-label" htmlFor="vnpay" style={{cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
                <span style={{fontSize: '28px', marginRight: '12px'}}>💳</span>
                <div>
                  <strong style={{color: '#007bff', fontSize: '16px'}}>VNPay - Thanh toán điện tử</strong>
                  <div style={{fontSize: '13px', color: '#6c757d', marginTop: '2px'}}>
                    ATM, Visa, MasterCard, Internet Banking
                  </div>
                  <div style={{fontSize: '12px', color: '#007bff', fontWeight: 'bold', marginTop: '4px'}}>
                    🏦 Ngân hàng ảo NCB - Dành cho test
                  </div>
                  <div style={{fontSize: '11px', color: '#ff9800', fontWeight: 'bold', marginTop: '2px'}}>
                    ⚠️ Sandbox mode - Có thể không ổn định
                  </div>
                </div>
              </label>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <div style={{display: 'flex', gap: '10px', marginRight: 'auto'}}>
            <Button
              color="info"
              onClick={this.testVnpayConfig}
              disabled={isProcessing}
              size="sm"
            >
              <i className="fas fa-cog"></i> Test
            </Button>
            <Button
              color="success"
              onClick={this.checkPaymentStatus}
              disabled={isProcessing}
              size="sm"
            >
              <i className="fas fa-sync-alt"></i> Check
            </Button>
            <Button
              color="secondary"
              onClick={() => {
                console.log("🔍 Debug selectedHistory:", this.props.selectedHistory);
                toast.info("Check console for debug info");
              }}
              disabled={isProcessing}
              size="sm"
            >
              <i className="fas fa-bug"></i> Debug
            </Button>
            {vnpayError && paymentMethod === "VNPay" && (
              <Button
                color="warning"
                onClick={this.handleVnpayPayment}
                disabled={isProcessing}
                size="sm"
              >
                <i className="fas fa-redo"></i> Retry
              </Button>
            )}
          </div>
          <Button
            color="primary"
            onClick={this.handleConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? "Đang xử lý..." : "Xác nhận"}
          </Button>
          <Button color="secondary" onClick={toggle} disabled={isProcessing}>
            Hủy
          </Button>
        </ModalFooter>
      </Modal>
    );
  }
}

export default PaymentModal;
