import React, { Component } from "react";
import { FormattedMessage } from "react-intl";
import { connect } from "react-redux";
import "./ManageDoctor.scss";
import * as actions from "../../../store/actions";

import { CRUD_ACTIONS, LANGUAGES } from "../../../utils";

import MarkdownIt from "markdown-it";
import MdEditor from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";

import Select from "react-select";
import { getDetailInforDoctor } from "../../../services/userService";
import { filterDoctors } from "../../../services/doctorService";
import DoctorRevenueModal from "./modals/DoctorRevenueModal";

import { withRouter } from "../../../utils/withRouter";

// const options = [
//   { value: "chocolate", label: "Chocolate" },
//   { value: "strawberry", label: "Strawberry" },
//   { value: "vanilla", label: "Vanilla" },
// ];

const mdParser = new MarkdownIt(/* Markdown-it options */);

class ManageDoctor extends Component {
  constructor(props) {
    super(props);
    this.state = {
      firstName: "",
      lastName: "",
      position: "",
      positionArr: [],

      //save to markdown table
      contentMarkdown: "",
      contentHTML: "",
      selectedOption: "",
      description: "",
      listDoctors: [],
      listDoctorsRaw: [],
      hasOldData: false,

      //save to doctor_infor table
      listPrice: [],
      listPayment: [],
      listProvince: [],
      listClinic: [],
      listSpecialty: [],
      selectedPrice: "",
      selectedPayment: "",
      selectedProvice: "",
      selectedClinic: "",
      selectedSpecialty: "",
      nameClinic: "",
      addressClinic: "",
      note: "",
      clinicId: "",
      specialtyId: "",

      // Modal doanh thu
      isRevenueModalOpen: false,
      selectedDoctorId: null,
    };
  }

  componentDidMount = async () => {
    this.props.getPositionStart();
    this.props.fetchAllDoctors();
    this.props.getAllRequiredDoctorInfor();
    let res = await filterDoctors({});
    if (res && res.errCode === 0) {
      this.setState({
        listDoctorsRaw: res.data,
      });
    }
  };

  buildDataInputSelect = (inputData, type) => {
    let result = [];
    let { language } = this.props;
    if (inputData && inputData.length > 0) {
      if (type === "USERS") {
        inputData.map((item, index) => {
          let object = {};
          let labelVi = `${item.lastName} ${item.firstName}`;
          let labelEn = `${item.firstName} ${item.lastName}`;
          object.label = language === LANGUAGES.VI ? labelVi : labelEn;
          object.value = item.id;
          result.push(object);
        });
      }
      if (type === "PRICE") {
        inputData.map((item, index) => {
          let object = {};
          let labelVi = `${item.valueVi}`;
          let labelEn = `${item.valueEn} USD`;
          object.label = language === LANGUAGES.VI ? labelVi : labelEn;
          object.value = item.keyMap;
          result.push(object);
        });
      }
      if (type === "PAYMENT" || type === "PROVINCE") {
        inputData.map((item, index) => {
          let object = {};
          let labelVi = `${item.valueVi}`;
          let labelEn = `${item.valueEn}`;
          object.label = language === LANGUAGES.VI ? labelVi : labelEn;
          object.value = item.keyMap;
          result.push(object);
        });
      }
      if (type === "SPECIALTY") {
        inputData.map((item, index) => {
          let object = {};

          object.label = item.name;
          object.value = item.id;
          result.push(object);
        });
      }

      if (type === "CLINIC") {
        inputData.map((item, index) => {
          let object = {};

          object.label = item.name;
          object.value = item.id;
          result.push(object);
        });
      }
    }
    return result;
  };
  componentDidUpdate(prevProps, prevState, snapshot) {
    if (prevProps.positionRedux !== this.props.positionRedux) {
      let arrPositions = this.props.positionRedux;
      this.setState({
        positionArr: arrPositions,
      });
    }
    // if (prevProps.allDoctors !== this.props.allDoctors) {
    //   this.setState({
    //     listDoctorsRaw:this.props.allDoctors
    //   })
    //   let dataSelect = this.buildDataInputSelect(
    //     this.props.allDoctors,
    //     "USERS"
    //   );
    //   this.setState({
    //     listDoctors: dataSelect,
    //   });
    // }

    if (prevProps.language !== this.props.language) {
      let dataSelect = this.buildDataInputSelect(
        this.props.allDoctors,
        "USERS"
      );

      let { resPayment, resPrice, resProvince } =
        this.props.allRequiredDoctorInfor;
      let dataSelectPrice = this.buildDataInputSelect(resPrice, "PRICE");
      let dataSelectPayment = this.buildDataInputSelect(resPayment, "PAYMENT");
      let dataSelectProvince = this.buildDataInputSelect(
        resProvince,
        "PROVINCE"
      );
      // let dataSelectSpecialty = this.buildDataInputSelect(
      //   resSpecialty,
      //   "SPECIALTY"
      // );
      this.setState({
        listDoctors: dataSelect,
        listPrice: dataSelectPrice,
        listPayment: dataSelectPayment,
        listProvince: dataSelectProvince,
        // listSpecialty: dataSelectSpecialty,
      });
    }

    if (
      prevProps.allRequiredDoctorInfor !== this.props.allRequiredDoctorInfor
    ) {
      let { resPayment, resPrice, resProvince, resSpecialty, resClinic } =
        this.props.allRequiredDoctorInfor;
      let dataSelectPrice = this.buildDataInputSelect(resPrice, "PRICE");
      let dataSelectPayment = this.buildDataInputSelect(resPayment, "PAYMENT");
      let dataSelectProvince = this.buildDataInputSelect(
        resProvince,
        "PROVINCE"
      );
      let dataSelectSpecialty = this.buildDataInputSelect(
        resSpecialty,
        "SPECIALTY"
      );
      let dataSelectClinic = this.buildDataInputSelect(resClinic, "CLINIC");
      this.setState({
        listPrice: dataSelectPrice,
        listPayment: dataSelectPayment,
        listProvince: dataSelectProvince,
        listSpecialty: dataSelectSpecialty,
        listClinic: dataSelectClinic,
      });
    }
  }

  handleEditorChange = ({ html, text }) => {
    this.setState({
      contentMarkdown: text,
      contentHTML: html,
    });
  };

  handleSaveContentMarkdown = () => {
    let { hasOldData } = this.state;
    this.props.saveDetailDoctorAction({
      contentHTML: this.state.contentHTML,
      contentMarkdown: this.state.contentMarkdown,
      description: this.state.description,
      doctorId: this.state.selectedOption.value,
      action: hasOldData === true ? CRUD_ACTIONS.EDIT : CRUD_ACTIONS.CREATE,

      selectedPrice: this.state.selectedPrice.value,
      selectedPayment: this.state.selectedPayment.value,
      selectedProvice: this.state.selectedProvice.value,
      nameClinic: this.state.nameClinic,
      addressClinic: this.state.addressClinic,
      note: this.state.note,
      clinicId:
        this.state.selectedClinic && this.state.selectedClinic.value
          ? this.state.selectedClinic.value
          : "",
      specialtyId: this.state.selectedSpecialty.value,
    });
  };

  handleChangeSelect = async (selectedOption) => {
    console.log("selectedOption", selectedOption);
    this.setState({ selectedOption });
    let { listPayment, listPrice, listProvince, listSpecialty, listClinic } =
      this.state;
    let res = await getDetailInforDoctor(selectedOption.value);
    if (res && res.errCode === 0 && res.data && res.data.Markdown) {
      let markdown = res.data.Markdown;

      let addressClinic = "",
        nameClinic = "",
        note = "",
        paymentId = "",
        priceId = "",
        provinceId = "",
        specialtyId = "",
        clinicId = "",
        selectedPayment = "",
        selectedPrice = "",
        selectedProvice = "",
        selectedSpecialty = "",
        selectedClinic = "";

      if (res.data.Doctor_Infor) {
        addressClinic = res.data.Doctor_Infor.addressClinic;
        nameClinic = res.data.Doctor_Infor.nameClinic;
        note = res.data.Doctor_Infor.note;
        paymentId = res.data.Doctor_Infor.paymentId;
        priceId = res.data.Doctor_Infor.priceId;
        provinceId = res.data.Doctor_Infor.provinceId;
        specialtyId = res.data.Doctor_Infor.specialtyId;
        clinicId = res.data.Doctor_Infor.clinicId;

        selectedPayment = listPayment.find((item) => {
          return item && item.value === paymentId;
        });
        selectedPrice = listPrice.find((item) => {
          return item && item.value === priceId;
        });
        selectedProvice = listProvince.find((item) => {
          return item && item.value === provinceId;
        });
        selectedSpecialty = listSpecialty.find((item) => {
          return item && item.value === specialtyId;
        });
        selectedClinic = listClinic.find((item) => {
          return item && item.value === clinicId;
        });
      }
      this.setState({
        contentHTML: markdown.contentHTML,
        contentMarkdown: markdown.contentMarkdown,
        description: markdown.description,
        hasOldData: true,
        addressClinic: addressClinic,
        nameClinic: nameClinic,
        note: note,
        selectedPayment: selectedPayment,
        selectedPrice: selectedPrice,
        selectedProvice: selectedProvice,
        selectedSpecialty: selectedSpecialty,
        selectedClinic: selectedClinic,
      });
    } else {
      this.setState({
        contentHTML: "",
        contentMarkdown: "",
        description: "",
        hasOldData: false,
        addressClinic: "",
        nameClinic: "",
        note: "",
        selectedPayment: "",
        selectedPrice: "",
        selectedProvice: "",
        selectedSpecialty: "",
        selectedClinic: "",
      });
    }
  };

  handleChangeSelectDoctorInfor = async (selectedOption, name) => {
    let stateName = name.name;
    let stateCopy = { ...this.state };
    stateCopy[stateName] = selectedOption;
    this.setState({
      ...stateCopy,
    });
  };

  handleOnChangeText = (event, id) => {
    let stateCopy = { ...this.state };
    stateCopy[id] = event.target.value;
    this.setState({
      ...stateCopy,
    });
  };

  onChangeInput = (event, id) => {
    let copyState = { ...this.state };

    copyState[id] = event.target.value;

    this.setState({
      ...copyState,
    });
  };

  handleReset = async () => {
    this.setState({
      firstName: "",
      lastName: "",
      position: "",
    });

    let res = await filterDoctors({});
    if (res && res.data) {
      this.setState({
        listDoctorsRaw: res.data,
      });
    }
  };

  handleFilterDoctors = async () => {
    let { firstName, lastName, position } = this.state;

    let data = {
      firstName: firstName,
      lastName: lastName,
      position: position,
    };

    let res = await filterDoctors(data);
    if (res && res.data) {
      this.setState({
        listDoctorsRaw: res.data,
      });
    }
  };

  handleViewDoctorRevenue = (doctorId) => {
    this.setState({
      isRevenueModalOpen: true,
      selectedDoctorId: doctorId,
    });
  };

  toggleRevenueModal = () => {
    this.setState({
      isRevenueModalOpen: !this.state.isRevenueModalOpen,
    });
  };

  render() {
    let {
      hasOldData,
      listSpecialty,
      listDoctorsRaw,
      firstName,
      lastName,
      position,
    } = this.state;
    let positions = this.state.positionArr;
    let { language } = this.props;

    console.log("listDoctorsRaw", listDoctorsRaw);
    // let arrUsers = this.state.usersRedux;

    // selectedPrice: "",
    // selectedPayment: "",
    // selectedProvice: "",

    return (
      <div className="manage-doctor-modern">
        <div className="page-header">
          <h2 className="page-title">
            <FormattedMessage id="admin.manage-doctor.title" />
          </h2>
        </div>

        <div className="filter-section">
          <div className="filter-header">
            <h3 className="filter-title">
              <i className="fas fa-filter"></i>
              <FormattedMessage id="medical-history.filters" />
            </h3>
          </div>
          <div className="filter-form">
            <div className="row">
              <div className="col-md-4">
                <div className="form-group">
                  <label className="form-label">
                    <FormattedMessage id="manage-user.first-name" />
                  </label>
                  <input
                    value={firstName}
                    onChange={(event) => this.onChangeInput(event, "firstName")}
                    type="text"
                    className="form-control modern-input"
                    placeholder="Nhập tên..."
                  />
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-group">
                  <label className="form-label">
                    <FormattedMessage id="manage-user.last-name" />
                  </label>
                  <input
                    value={lastName}
                    onChange={(event) => this.onChangeInput(event, "lastName")}
                    type="text"
                    className="form-control modern-input"
                    placeholder="Nhập họ..."
                  />
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-group">
                  <label className="form-label">
                    <FormattedMessage id="manage-user.position" />
                  </label>
                  <select
                    className="form-control modern-select"
                    onChange={(event) => {
                      this.onChangeInput(event, "position");
                    }}
                    value={position}
                  >
                    <option value="">
                      {language === LANGUAGES.VI
                        ? "Chọn chức danh"
                        : "Choose position"}
                    </option>
                    {positions &&
                      positions.length > 0 &&
                      positions.map((item, index) => {
                        return (
                          <option key={index} value={item.keyMap}>
                            {language === LANGUAGES.VI ? item.valueVi : item.valueEn}
                          </option>
                        );
                      })}
                  </select>
                </div>
              </div>
            </div>
            <div className="filter-actions">
              <button
                onClick={() => this.handleFilterDoctors()}
                type="button"
                className="btn btn-apply"
              >
                <i className="fas fa-search"></i>
                <FormattedMessage id="medical-history.apply" />
              </button>
              <button
                onClick={() => this.handleReset()}
                type="button"
                className="btn btn-reset"
              >
                <i className="fas fa-undo"></i>
                <FormattedMessage id="medical-history.reset" />
              </button>
            </div>
          </div>
        </div>

        <div className="doctors-table-section">
          <div className="table-header">
            <h3 className="table-title">
              <i className="fas fa-user-md"></i>
              Danh sách nha sĩ ({listDoctorsRaw.length})
            </h3>
          </div>
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th className="col-number">#</th>
                  <th className="col-image">Ảnh</th>
                  <th className="col-name">
                    <FormattedMessage id="admin.manage-doctor.name" />
                  </th>
                  <th className="col-position">
                    <FormattedMessage id="admin.manage-doctor.position" />
                  </th>
                  <th className="col-specialty">
                    <FormattedMessage id="admin.manage-doctor.specialty-head" />
                  </th>
                  <th className="col-province">
                    <FormattedMessage id="admin.manage-doctor.province" />
                  </th>
                  <th className="col-actions">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {listDoctorsRaw.map((doctor, index) => {
                  let imageBase64 = "";
                  if (doctor.image) {
                    imageBase64 = new Buffer(doctor.image, "base64").toString(
                      "binary"
                    );
                  }
                  return (
                    <tr key={doctor.id} className="table-row">
                      <td className="row-number">{index + 1}</td>
                      <td className="row-image">
                        <div 
                          className="doctor-avatar"
                          style={{
                            backgroundImage: `url(${doctor.image})`,
                          }}
                        ></div>
                      </td>
                      <td className="row-name">
                        <div className="doctor-name">
                          {doctor.lastName + " " + doctor.firstName}
                        </div>
                      </td>
                      <td className="row-position">
                        <span className="position-badge">
                          {language == "en"
                            ? doctor.positionData.valueEn
                            : doctor.positionData.valueVi}
                        </span>
                      </td>
                      <td className="row-specialty">
                        <span className="specialty-tag">
                          {doctor.Doctor_Infor.specialtyData.name}
                        </span>
                      </td>
                      <td className="row-province">
                        {language == "en"
                          ? doctor.Doctor_Infor.provinceTypeData.valueEn
                          : doctor.Doctor_Infor.provinceTypeData.valueVi}
                      </td>
                      <td className="row-actions">
                        <div className="action-buttons">
                          <button
                            className="btn-action btn-edit"
                            onClick={() => {
                              this.props.navigate(
                                `/admin-dashboard/manage-doctor/edit/${doctor.id}`,
                                { replace: true }
                              );
                            }}
                            title="Chỉnh sửa"
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            className="btn-action btn-revenue"
                            onClick={() => this.handleViewDoctorRevenue(doctor.id)}
                            title="Xem doanh thu"
                          >
                            <i className="fas fa-chart-line"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* <div className="manage-doctor-container">
        <div className="manage-doctor-title">
          <FormattedMessage id="admin.manage-doctor.title" />
        </div>
        <div className="more-infor">
          <div className="content-left form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.select-doctor" />
            </label>
            <Select
              value={this.state.selectedOption}
              onChange={this.handleChangeSelect}
              options={this.state.listDoctors}
              placeholder={
                <FormattedMessage id="admin.manage-doctor.select-doctor" />
              }
            />
          </div>
          <div className="content-right form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.intro" />
            </label>
            <textarea
              className="form-control"
              onChange={(event) =>
                this.handleOnChangeText(event, "description")
              }
              value={this.state.description}
            ></textarea>
          </div>
        </div>
        <div className="more-infor-extra row">
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.price" />
            </label>
            <Select
              value={this.state.selectedPrice}
              onChange={this.handleChangeSelectDoctorInfor}
              options={this.state.listPrice}
              placeholder={<FormattedMessage id="admin.manage-doctor.price" />}
              name="selectedPrice"
            />
          </div>
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.payment" />
            </label>
            <Select
              value={this.state.selectedPayment}
              onChange={this.handleChangeSelectDoctorInfor}
              options={this.state.listPayment}
              placeholder={
                <FormattedMessage id="admin.manage-doctor.payment" />
              }
              name="selectedPayment"
            />
          </div>
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.province" />
            </label>
            <Select
              value={this.state.selectedProvice}
              onChange={this.handleChangeSelectDoctorInfor}
              options={this.state.listProvince}
              placeholder={
                <FormattedMessage id="admin.manage-doctor.province" />
              }
              name="selectedProvice"
            />
          </div>
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.nameClinic" />
            </label>
            <input
              className="form-control"
              onChange={(event) => this.handleOnChangeText(event, "nameClinic")}
              value={this.state.nameClinic}
            />
          </div>
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.addressClinic" />
            </label>
            <input
              className="form-control"
              onChange={(event) =>
                this.handleOnChangeText(event, "addressClinic")
              }
              value={this.state.addressClinic}
            />
          </div>
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.note" />
            </label>
            <input
              className="form-control"
              onChange={(event) => this.handleOnChangeText(event, "note")}
              value={this.state.note}
            />
          </div>
        </div>
        <div className="row">
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.specialty" />
            </label>
            <Select
              value={this.state.selectedSpecialty}
              onChange={this.handleChangeSelectDoctorInfor}
              options={this.state.listSpecialty}
              placeholder={
                <FormattedMessage id="admin.manage-doctor.specialty" />
              }
              name="selectedSpecialty"
            />
          </div>
          <div className="col-4 form-group">
            <label>
              <FormattedMessage id="admin.manage-doctor.select-clinic" />
            </label>
            <Select
              value={this.state.selectedClinic}
              onChange={this.handleChangeSelectDoctorInfor}
              options={this.state.listClinic}
              placeholder={
                <FormattedMessage id="admin.manage-doctor.select-clinic" />
              }
              name="selectedClinic"
            />
          </div>
        </div>
        <div className="manage-doctor-editor">
          <MdEditor
            style={{ height: "300px" }}
            renderHTML={(text) => mdParser.render(text)}
            onChange={this.handleEditorChange}
            value={this.state.contentMarkdown}
          />
        </div>

        <button
          onClick={() => this.handleSaveContentMarkdown()}
          className={
            hasOldData === true
              ? "save-content-doctor"
              : "create-content-doctor"
          }
        >
          {hasOldData === true ? (
            <span>
              <FormattedMessage id="admin.manage-doctor.save" />
            </span>
          ) : (
            <span>
              <FormattedMessage id="admin.manage-doctor.add" />
            </span>
          )}
        </button>
      </div> */}
        <DoctorRevenueModal
          isOpen={this.state.isRevenueModalOpen}
          toggle={this.toggleRevenueModal}
          language={this.props.language}
          doctorId={this.state.selectedDoctorId}
        />
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    positionRedux: state.admin.positions,
    language: state.app.language,
    allDoctors: state.admin.allDoctors,
    allRequiredDoctorInfor: state.admin.allRequiredDoctorInfor,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getPositionStart: () => dispatch(actions.fetchPositionStart()),
    fetchAllDoctors: () => dispatch(actions.fetchAllDoctors()),
    getAllRequiredDoctorInfor: () => dispatch(actions.getRequiredDoctorInfor()),
    saveDetailDoctorAction: (data) =>
      dispatch(actions.saveDetailDoctorAction(data)),
  };
};

export default withRouter(
  connect(mapStateToProps, mapDispatchToProps)(ManageDoctor)
);
