import React, { useState, useEffect } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table, Row, Col, FormGroup, Label, Input } from "reactstrap";
import { FormattedMessage } from "react-intl";
import { getHealthAppointmentDoneList } from "../../../../../../services/userService";
import moment from "moment";
import { LANGUAGES } from "../../../../../../utils";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import { BounceLoader } from "react-spinners";
import DatePicker from "../../../../../../components/Input/DatePicker";

const HealthAppointmentDoneModal = ({ isOpen, toggle, language }) => {
  const [appointmentList, setAppointmentList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [startDate, setStartDate] = useState(moment().startOf('month').valueOf());
  const [endDate, setEndDate] = useState(moment().valueOf());
  const [filteredAppointmentList, setFilteredAppointmentList] = useState([]);

  useEffect(() => {
    if (isOpen) {
      fetchAppointmentData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (appointmentList && appointmentList.length > 0) {
      filterAppointmentsByDate();
    }
  }, [appointmentList, startDate, endDate]);

  const fetchAppointmentData = async () => {
    setIsLoading(true);
    try {
      // Sử dụng API mới để lấy danh sách các ca khám đã hoàn thành
      const res = await getHealthAppointmentDoneList();

      if (res && res.errCode === 0) {
        setAppointmentList(res.data);
      } else {
        toast.error(language === LANGUAGES.VI ? "Không thể tải dữ liệu" : "Cannot load data");
      }
    } catch (error) {
      console.error("Error fetching appointment data:", error);
      toast.error(language === LANGUAGES.VI ? "Lỗi khi tải dữ liệu" : "Error loading data");
    } finally {
      setIsLoading(false);
    }
  };

  const filterAppointmentsByDate = () => {
    const filtered = appointmentList.filter(item => {
      const appointmentDate = moment.unix(+item.date / 1000).valueOf();
      return appointmentDate >= startDate && appointmentDate <= endDate;
    });
    setFilteredAppointmentList(filtered);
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
        Tổng ca khám nha thành công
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

          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Tên bệnh nhân</th>
                <th>Thời gian</th>
                <th>Ngày</th>
                <th>Nha sĩ</th>
                <th>Dịch vụ</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointmentList && filteredAppointmentList.length > 0 ? (
                filteredAppointmentList.map((item, index) => {
                  let time = language === LANGUAGES.VI ?
                    item.timeTypeDataPatient?.valueVi :
                    item.timeTypeDataPatient?.valueEn;

                  let date = language === LANGUAGES.VI ?
                    moment.unix(+item.date / 1000).format("DD/MM/YYYY") :
                    moment.unix(+item.date / 1000).locale("en").format("MM/DD/YYYY");

                  return (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item.patientData?.firstName} {item.patientData?.lastName}</td>
                      <td>{time}</td>
                      <td>{date}</td>
                      <td>{item.doctorData?.firstName} {item.doctorData?.lastName}</td>
                      <td>{item.specialtyData?.name}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">
                    Không có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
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

export default HealthAppointmentDoneModal;
