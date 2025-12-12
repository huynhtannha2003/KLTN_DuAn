import React, { useState, useEffect } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table } from "reactstrap";
import { FormattedMessage } from "react-intl";
import { getNewUsersList } from "../../../../../../services/userService";
import moment from "moment";
import { LANGUAGES } from "../../../../../../utils";
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import { BounceLoader } from "react-spinners";

const NewUsersModal = ({ isOpen, toggle, language }) => {
  const [userList, setUserList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchNewUsersData();
    }
  }, [isOpen]);

  const fetchNewUsersData = async () => {
    setIsLoading(true);
    try {
      // Sử dụng API mới để lấy danh sách người dùng mới trong ngày
      const res = await getNewUsersList();

      if (res && res.errCode === 0) {
        setUserList(res.data);
      } else {
        toast.error(language === LANGUAGES.VI ? "Không thể tải dữ liệu" : "Cannot load data");
      }
    } catch (error) {
      console.error("Error fetching new users data:", error);
      toast.error(language === LANGUAGES.VI ? "Lỗi khi tải dữ liệu" : "Error loading data");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg">
      <ModalHeader toggle={toggle}>
        Người dùng mới
      </ModalHeader>
      <ModalBody>
        <LoadingOverlay active={isLoading} spinner={<BounceLoader color={"#86e7d4"} size={60} />}>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Email</th>
                <th>Tên</th>
                <th>Họ</th>
                <th>Số điện thoại</th>
                <th>Địa chỉ</th>
                <th>Giới tính</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {userList && userList.length > 0 ? (
                userList.map((item, index) => {
                  let createdAt = language === LANGUAGES.VI ?
                    moment(item.createdAt).format("DD/MM/YYYY HH:mm") :
                    moment(item.createdAt).locale("en").format("MM/DD/YYYY HH:mm");

                  let gender = "";
                  if (item.genderData) {
                    gender = language === LANGUAGES.VI ? item.genderData.valueVi : item.genderData.valueEn;
                  }

                  return (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item.email}</td>
                      <td>{item.firstName}</td>
                      <td>{item.lastName}</td>
                      <td>{item.phonenumber}</td>
                      <td>{item.address}</td>
                      <td>{gender}</td>
                      <td>{createdAt}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="text-center">
                    Không có người dùng mới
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

export default NewUsersModal;
