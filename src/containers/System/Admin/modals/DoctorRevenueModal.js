import React, { useState, useEffect } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table, Row, Col, FormGroup, Label } from "reactstrap";
import { getDoctorRevenueByDateRange } from "../../../../services/userService";
import moment from "moment";
import { LANGUAGES } from "../../../../utils";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import { BounceLoader } from "react-spinners";
import DatePicker from "../../../../components/Input/DatePicker";
import { formatCurrency } from "../../../../utils/formatCurrency";

const DoctorRevenueModal = ({ isOpen, toggle, language, doctorId }) => {
  const [revenueData, setRevenueData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [startDate, setStartDate] = useState(moment().startOf('year').valueOf());
  const [endDate, setEndDate] = useState(moment().valueOf());

  useEffect(() => {
    if (isOpen && doctorId) {
      fetchDoctorRevenueData();
    }
  }, [isOpen, doctorId, startDate, endDate]);

  const fetchDoctorRevenueData = async () => {
    setIsLoading(true);
    try {
      // Format ngày tháng
      const formattedStartDate = moment(startDate).format("YYYY-MM-DD");
      const formattedEndDate = moment(endDate).format("YYYY-MM-DD");

      // Gọi API để lấy dữ liệu doanh thu của nha sĩ
      const res = await getDoctorRevenueByDateRange(doctorId, formattedStartDate, formattedEndDate);

      if (res && res.errCode === 0) {
        setRevenueData(res.data);
      } else {
        toast.error("Không thể tải dữ liệu doanh thu");
      }
    } catch (error) {
      console.error("Error fetching doctor revenue data:", error);
      toast.error("Lỗi khi tải dữ liệu doanh thu");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnChangeDatePicker = (date, type) => {
    if (type === 'start') {
      setStartDate(date[0]);
    } else {
      setEndDate(date[0]);
    }
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg">
      <ModalHeader toggle={toggle}>
        Doanh thu nha sĩ
      </ModalHeader>
      <ModalBody>
        <LoadingOverlay active={isLoading} spinner={<BounceLoader color={"#86e7d4"} size={60} />}>
          <Row className="mb-4">
            <Col md={6}>
              <FormGroup>
                <Label>Từ ngày</Label>
                <DatePicker
                  onChange={(date) => handleOnChangeDatePicker(date, 'start')}
                  className="form-control"
                  value={startDate}
                />
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label>Đến ngày</Label>
                <DatePicker
                  onChange={(date) => handleOnChangeDatePicker(date, 'end')}
                  className="form-control"
                  value={endDate}
                />
              </FormGroup>
            </Col>
          </Row>

          {revenueData ? (
            <div>
              <div className="doctor-info mb-4">
                <h4>{revenueData.doctor.lastName} {revenueData.doctor.firstName}</h4>
                <h5>Tổng doanh thu: <strong>{formatCurrency(revenueData.totalRevenue)}</strong></h5>
                <p>
                  Từ ngày {moment(startDate).format("DD/MM/YYYY")} đến ngày {moment(endDate).format("DD/MM/YYYY")}
                </p>
              </div>

              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Ngày</th>
                    <th>Doanh thu</th>
                    <th>Chi tiết</th>
                  </tr>
                </thead>
                <tbody>
                  {revenueData.revenueByDate && revenueData.revenueByDate.length > 0 ? (
                    revenueData.revenueByDate.map((item, index) => {
                      // Format ngày
                      const date = moment(item.date).format("DD/MM/YYYY");

                      return (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td>{date}</td>
                          <td>{formatCurrency(item.revenue)}</td>
                          <td>
                            {item.details && item.details.length > 0 ? (
                              <div>
                                <strong>Số ca: {item.details.length}</strong>
                                <ul className="pl-3 mb-0">
                                  {item.details.map((detail, idx) => (
                                    <li key={idx}>
                                      {detail.patientData.lastName} {detail.patientData.firstName} - {formatCurrency(detail.totalFee)}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : (
                              "Không có ca khám"
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center">
                        Không có dữ liệu doanh thu
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center">
              Không có dữ liệu doanh thu
            </div>
          )}
        </LoadingOverlay>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={toggle}>
          Đóng
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default DoctorRevenueModal;
