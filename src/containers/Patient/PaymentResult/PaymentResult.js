import React, { Component } from 'react';
import { connect } from 'react-redux';
import './PaymentResult.scss';

class PaymentResult extends Component {
    constructor(props) {
        super(props);
        this.state = {
            status: '',
            message: '',
            historyId: '',
            code: ''
        };
    }

    componentDidMount() {
        // Lấy parameters từ URL
        const urlParams = new URLSearchParams(window.location.search);
        const status = urlParams.get('status');
        const message = urlParams.get('message');
        const historyId = urlParams.get('historyId');
        const code = urlParams.get('code');

        this.setState({
            status: status || '',
            message: decodeURIComponent(message || ''),
            historyId: historyId || '',
            code: code || ''
        });
    }

    handleBackToHome = () => {
        if (this.props.history) {
            this.props.history.push('/home');
        } else {
            window.location.href = '/home';
        }
    };

    handleBackToAdmin = () => {
        if (this.props.history) {
            this.props.history.push('/admin-dashboard/receptionist/manage-bills');
        } else {
            window.location.href = '/admin-dashboard/receptionist/manage-bills';
        }
    };

    handleViewInvoices = () => {
        if (this.props.history) {
            this.props.history.push('/user/invoices');
        } else {
            window.location.href = '/user/invoices';
        }
    };

    render() {
        const { status, message, historyId, code } = this.state;

        return (
            <div className="payment-result-container">
                <div className="payment-result-content">
                    {status === 'success' && (
                        <div className="success-result">
                            <div className="success-icon">
                                <i className="fas fa-check-circle"></i>
                            </div>
                            <h2>Thanh toán thành công!</h2>
                            <p className="success-message">{message}</p>
                            {historyId && (
                                <p className="history-info">
                                    Mã hóa đơn: <strong>#{historyId}</strong>
                                </p>
                            )}
                            <div className="success-details">
                                <p>✅ Giao dịch đã được xử lý thành công</p>
                                <p>✅ Hóa đơn đã được cập nhật</p>
                                <p>✅ Email xác nhận sẽ được gửi đến bạn</p>
                            </div>
                            <div className="invoice-action">
                                <button
                                    className="btn btn-success"
                                    onClick={this.handleViewInvoices}
                                    style={{ marginTop: '15px' }}
                                >
                                    <i className="fas fa-file-invoice-dollar"></i>
                                    Xem hóa đơn
                                </button>
                            </div>
                        </div>
                    )}

                    {status === 'failed' && (
                        <div className="failed-result">
                            <div className="failed-icon">
                                <i className="fas fa-times-circle"></i>
                            </div>
                            <h2>Thanh toán thất bại!</h2>
                            <p className="failed-message">{message}</p>
                            {code && (
                                <p className="error-code">
                                    Mã lỗi: <strong>{code}</strong>
                                </p>
                            )}
                            <div className="failed-details">
                                <p>❌ Giao dịch không thành công</p>
                                <p>💡 Vui lòng thử lại hoặc chọn phương thức thanh toán khác</p>
                                <p>📞 Liên hệ hỗ trợ nếu vấn đề tiếp tục xảy ra</p>
                            </div>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="error-result">
                            <div className="error-icon">
                                <i className="fas fa-exclamation-triangle"></i>
                            </div>
                            <h2>Có lỗi xảy ra!</h2>
                            <p className="error-message">{message}</p>
                            <div className="error-details">
                                <p>⚠️ Hệ thống gặp sự cố trong quá trình xử lý</p>
                                <p>🔄 Vui lòng thử lại sau ít phút</p>
                                <p>📞 Liên hệ bộ phận kỹ thuật nếu cần hỗ trợ</p>
                            </div>
                        </div>
                    )}

                    <div className="action-buttons">
                        <button
                            className="btn btn-primary"
                            onClick={this.handleBackToHome}
                        >
                            <i className="fas fa-home"></i>
                            Về trang chủ
                        </button>

                        <button
                            className="btn btn-secondary"
                            onClick={this.handleBackToAdmin}
                        >
                            <i className="fas fa-file-invoice"></i>
                            Quản lý hóa đơn
                        </button>
                    </div>

                    <div className="support-info">
                        <h4>Cần hỗ trợ?</h4>
                        <p>
                            📞 Hotline: <strong>1900-xxxx</strong><br/>
                            📧 Email: <strong>support@nhakhoa.com</strong><br/>
                            💬 FaceBook: <a href="https://www.facebook.com/profile.php?id=61581415480033" target="_blank" rel="noopener noreferrer">
                                https://www.facebook.com/profile.php?id=61581415480033
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        );
    }
}

const mapStateToProps = state => {
    return {
        language: state.app.language,
    };
};

export default connect(mapStateToProps)(PaymentResult);
