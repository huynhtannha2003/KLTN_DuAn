import React, { useState, useEffect } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table } from "reactstrap";
// import { FormattedMessage } from "react-intl"; (unused)
import { getRevenueByDateRange } from "../../../../../../services/userService";
import moment from "moment";
import { LANGUAGES } from "../../../../../../utils";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import { BounceLoader } from "react-spinners";
import { formatCurrency } from "../../../../../../utils/formatCurrency";
import WeeklyRevenueDetailsModal from './WeeklyRevenueDetailsModal';

const WeeklyRevenueModal = ({ isOpen, toggle, language }) => {
  const [revenueData, setRevenueData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isOpen) {
      fetchWeeklyRevenueData();
    }
  }, [isOpen]);

  const fetchWeeklyRevenueData = async () => {
    setIsLoading(true);
    try {
      // Lấy ngày hiện tại và ngày 7 ngày trước
      const endDate = moment().format("YYYY-MM-DD");
      const startDate = moment().subtract(6, "days").format("YYYY-MM-DD");

      // Sử dụng API getRevenueByDateRange để lấy dữ liệu doanh thu trong 7 ngày
      const res = await getRevenueByDateRange(startDate, endDate);

      if (res && res.errCode === 0) {
        // Tính tổng doanh thu
        let total = 0;
        if (res.data && res.data.length > 0) {
          res.data.forEach(item => {
            total += parseFloat(item.revenue || 0);
          });
        }

        setRevenueData(res.data);
        setTotalRevenue(total);
      } else {
        toast.error(language === LANGUAGES.VI ? "Không thể tải dữ liệu" : "Cannot load data");
      }
    } catch (error) {
      console.error("Error fetching weekly revenue data:", error);
      toast.error(language === LANGUAGES.VI ? "Lỗi khi tải dữ liệu" : "Error loading data");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg">
      <ModalHeader toggle={toggle}>
        Doanh thu theo tuần
      </ModalHeader>
      <ModalBody>
        <LoadingOverlay active={isLoading} spinner={<BounceLoader color={"#86e7d4"} size={60} />}>
          <div className="mb-3">
            <h5>
              Tổng doanh thu: <strong>{formatCurrency(totalRevenue)}</strong>
            </h5>
            <p>
              Từ ngày {moment().subtract(6, "days").format("DD/MM/YYYY")} đến ngày {moment().format("DD/MM/YYYY")}
            </p>
          </div>

          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Ngày</th>
                <th>Doanh thu</th>
              </tr>
            </thead>
            <tbody>
                  {revenueData && revenueData.length > 0 ? (
                revenueData.map((item, index) => {
                  // Lấy doanh thu từ dữ liệu API
                  const dailyRevenue = parseFloat(item.revenue || 0);

                  // Format ngày
                  const date = moment(item.date).format("DD/MM/YYYY");

                  const handleRowClick = () => {
                    setSelectedDate(moment(item.date).format('YYYY-MM-DD'));
                    setIsDetailsOpen(true);
                  };

                  return (
                    <tr key={index} style={{cursor: 'pointer'}} onClick={handleRowClick}>
                      <td>{index + 1}</td>
                      <td>{date}</td>
                      <td>{formatCurrency(dailyRevenue)}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="3" className="text-center">
                    Không có dữ liệu doanh thu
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
      <WeeklyRevenueDetailsModal
        isOpen={isDetailsOpen}
        toggle={() => setIsDetailsOpen(!isDetailsOpen)}
        language={language}
        date={selectedDate}
      />
    </Modal>
  );
};

export default WeeklyRevenueModal;
