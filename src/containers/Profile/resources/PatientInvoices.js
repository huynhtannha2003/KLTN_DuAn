import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import ClimbingBoxLoader from "react-spinners/ClimbingBoxLoader";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from "reactstrap";
import moment from "moment";
import { FormattedMessage } from "react-intl";
import { getPatientInvoices, getInvoiceById } from "../../../services/userService";
import { formatCurrency } from "../../../utils/formatCurrency";
import "../scss/PatientInvoices.scss";

const PatientInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [isShowLoading, setIsShowLoading] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  
  const userInfo = useSelector((state) => state.user.userInfo);

  useEffect(() => {
    if (userInfo && userInfo.id) {
      fetchPatientInvoices();
    }
  }, [userInfo]);

  const fetchPatientInvoices = async () => {
    setIsShowLoading(true);
    try {
      let res = await getPatientInvoices(userInfo.id);
      if (res && res.errCode === 0) {
        setInvoices(res.data);
      } else {
        toast.error("Không thể tải danh sách hóa đơn!");
      }
    } catch (error) {
      console.error("Error fetching invoices:", error);
      toast.error("Lỗi khi tải dữ liệu!");
    } finally {
      setIsShowLoading(false);
    }
  };

  const handleViewDetail = async (invoice) => {
    try {
      let res = await getInvoiceById(invoice.id);
      if (res && res.errCode === 0) {
        setSelectedInvoice(res.data);
        setIsDetailModalOpen(true);
      } else {
        toast.error("Không thể tải chi tiết hóa đơn!");
      }
    } catch (error) {
      console.error("Error fetching invoice detail:", error);
      toast.error("Lỗi khi tải chi tiết hóa đơn!");
    }
  };

  const handlePrintInvoice = (invoice) => {
    // Tạo nội dung in hóa đơn
    const printContent = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h2 style="text-align: center; color: #2c5aa0;">HÓA ĐƠN KHÁM BỆNH</h2>
        <hr style="border: 1px solid #2c5aa0;">
        
        <div style="margin: 20px 0;">
          <h3>Thông tin bệnh nhân:</h3>
          <p><strong>Họ tên:</strong> ${invoice.patientDataInvoice?.lastName} ${invoice.patientDataInvoice?.firstName}</p>
          <p><strong>Email:</strong> ${invoice.patientDataInvoice?.email}</p>
          <p><strong>Số điện thoại:</strong> ${invoice.patientDataInvoice?.phonenumber}</p>
        </div>

        <div style="margin: 20px 0;">
          <h3>Thông tin khám bệnh:</h3>
          <p><strong>Bác sĩ:</strong> ${invoice.doctorDataInvoice?.lastName} ${invoice.doctorDataInvoice?.firstName}</p>
          <p><strong>Chuyên khoa:</strong> ${invoice.specialtyInvoiceData?.name}</p>
          <p><strong>Ngày khám:</strong> ${moment(invoice.createdAt).format("DD/MM/YYYY")}</p>
        </div>

        <div style="margin: 20px 0;">
          <h3>Chi phí:</h3>
          <p style="font-size: 18px;"><strong>Tổng tiền:</strong> <span style="color: #e74c3c;">${formatCurrency(invoice.totalCost)}</span></p>
        </div>

        <div style="margin-top: 40px; text-align: center;">
          <p><em>Cảm ơn quý khách đã sử dụng dịch vụ!</em></p>
        </div>
      </div>
    `;

    // Mở cửa sổ in
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Hóa đơn khám bệnh</title>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <LoadingOverlay
      active={isShowLoading}
      spinner={<ClimbingBoxLoader color={"#86e7d4"} size={15} />}
    >
      <div className="patient-invoices-container">
        <div className="title">
          <FormattedMessage id="patient.invoices.title" defaultMessage="Danh sách hóa đơn" />
        </div>

        {invoices && invoices.length > 0 ? (
          <div className="invoices-table">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f8f9fa" }}>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>STT</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Ngày khám</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Bác sĩ</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Chuyên khoa</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Tổng tiền</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice, index) => (
                  <tr key={invoice.id}>
                    <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                      {index + 1}
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                      {moment(invoice.createdAt).format("DD/MM/YYYY")}
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                      {invoice.doctorDataInvoice?.lastName} {invoice.doctorDataInvoice?.firstName}
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                      {invoice.specialtyInvoiceData?.name}
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center", color: "#e74c3c", fontWeight: "bold" }}>
                      {formatCurrency(invoice.totalCost)}
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                      <button
                        className="btn btn-info btn-sm me-2"
                        onClick={() => handleViewDetail(invoice)}
                        style={{ marginRight: "5px" }}
                      >
                        <i className="fas fa-eye"></i> Xem
                      </button>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handlePrintInvoice(invoice)}
                      >
                        <i className="fas fa-print"></i> In
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-data">
            <p>Chưa có hóa đơn nào.</p>
          </div>
        )}

        {/* Modal chi tiết hóa đơn */}
        <Modal isOpen={isDetailModalOpen} toggle={() => setIsDetailModalOpen(false)} size="lg">
          <ModalHeader toggle={() => setIsDetailModalOpen(false)}>
            Chi tiết hóa đơn
          </ModalHeader>
          <ModalBody>
            {selectedInvoice && (
              <div className="invoice-detail">
                <div className="row">
                  <div className="col-md-6">
                    <h5>Thông tin bệnh nhân</h5>
                    <p><strong>Họ tên:</strong> {selectedInvoice.patientDataInvoice?.lastName} {selectedInvoice.patientDataInvoice?.firstName}</p>
                    <p><strong>Email:</strong> {selectedInvoice.patientDataInvoice?.email}</p>
                    <p><strong>Số điện thoại:</strong> {selectedInvoice.patientDataInvoice?.phonenumber}</p>
                    <p><strong>Địa chỉ:</strong> {selectedInvoice.patientDataInvoice?.address}</p>
                  </div>
                  <div className="col-md-6">
                    <h5>Thông tin khám bệnh</h5>
                    <p><strong>Bác sĩ:</strong> {selectedInvoice.doctorDataInvoice?.lastName} {selectedInvoice.doctorDataInvoice?.firstName}</p>
                    <p><strong>Chuyên khoa:</strong> {selectedInvoice.specialtyInvoiceData?.name}</p>
                    <p><strong>Ngày khám:</strong> {moment(selectedInvoice.createdAt).format("DD/MM/YYYY HH:mm")}</p>
                    <p><strong>Tổng tiền:</strong> <span style={{ color: "#e74c3c", fontWeight: "bold", fontSize: "18px" }}>{formatCurrency(selectedInvoice.totalCost)}</span></p>
                  </div>
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={() => setIsDetailModalOpen(false)}>
              Đóng
            </Button>
            {selectedInvoice && (
              <Button color="primary" onClick={() => handlePrintInvoice(selectedInvoice)}>
                <i className="fas fa-print"></i> In hóa đơn
              </Button>
            )}
          </ModalFooter>
        </Modal>
      </div>
    </LoadingOverlay>
  );
};

export default PatientInvoices;
