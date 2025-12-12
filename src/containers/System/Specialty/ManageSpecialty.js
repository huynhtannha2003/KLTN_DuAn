import React, { Component } from "react";
import { connect } from "react-redux";
import { FormattedMessage } from "react-intl";
import "./ManageSpecialty.scss";
import MarkdownIt from "markdown-it";
import MdEditor from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";
import { LANGUAGES, CRUD_ACTIONS, CommonUtils } from "../../../utils";
import { createNewSpecialty } from "../../../services/userService";
import { toast } from "react-toastify";
import {
  filterSpecialties,
  deleteSpecialty,
} from "../../../services/specialtyService";
import { withRouter } from "../../../utils/withRouter";
import { formatCurrency } from "../../../utils/formatCurrency";

const mdParser = new MarkdownIt(/* Markdown-it options */);

class ManageSpecialty extends Component {
  constructor(props) {
    super(props);
    this.state = {
      name: "",
      imageBase64: "",
      price: 0,
      isDentail: false,
      descriptionHTML: "",
      descriptionMarkdown: "",
      listSpecialties: [],
    };
  }

  async componentDidMount() {
    await this.getAllSpecialties();
  }

  getAllSpecialties = async () => {
    let res = await filterSpecialties({});
    if (res && res.errCode === 0 && res.data) {
      let allSpecialties = res.data.reverse();
      this.setState({
        listSpecialties: allSpecialties,
      });
      console.log("res", res);
    }
  };

  async componentDidUpdate(prevProps, prevState, snapshot) {
    if (this.props.language !== prevProps.language) {
    }
  }

  handleOnChangeInput = (event, id) => {
    let stateCopy = { ...this.state };
    stateCopy[id] = event.target.value;
    this.setState({
      ...stateCopy,
    });
  };

  handleEditorChange = ({ html, text }) => {
    this.setState({
      descriptionHTML: html,
      descriptionMarkdown: text,
    });
  };

  handleOnChangeImage = async (event) => {
    let data = event.target.files;
    let file = data[0];
    if (file) {
      let base64 = await CommonUtils.getBase64(file);

      this.setState({
        imageBase64: base64,
      });
    }
  };

  handleSaveNewSpecialty = async () => {
    let res = await createNewSpecialty(this.state);

    if (res && res.errCode === 0) {
      if (this.props.language == "en") {
        toast.success("Add new specialty succeeds!");
      } else {
        toast.success("Thêm chuyên khoa thành công!");
      }

      this.setState({
        name: "",
        price: 0,
        isDentail: false,
        imageBase64: "",
        descriptionHTML: "",
        descriptionMarkdown: "",
      });
    } else {
      if (this.props.language == "en") {
        toast.error("Something wrongs!");
      } else {
        toast.error("Lỗi!");
      }
    }
  };

  handleDeleteSpecialty = async (specialtyId) => {
    let { language } = this.props;

    let res = await deleteSpecialty({ id: specialtyId });
    if (res && res.errCode === 0) {
      if (language === "en") {
        toast.success("Deleted!");
      } else {
        toast.success("Đã xóa!");
      }

      await this.getAllSpecialties();
    } else {
      if (language === "en") {
        toast.error("Delete failed!");
      } else {
        toast.success("Xóa thất bại!");
      }

      await this.getAllSpecialties();
    }
  };

  handleReset = async () => {
    this.setState({
      name: "",
    });

    await this.getAllSpecialties();
  };

  onChangeInput = (event, id) => {
    let copyState = { ...this.state };

    copyState[id] = event.target.value;

    this.setState({
      ...copyState,
    });
  };

  handleFilterSpecialties = async () => {
    let { name } = this.state;

    let data = {
      name: name,
    };

    let res = await filterSpecialties(data);

    if (res && res.data) {
      let allSpecialties = res.data.reverse();
      this.setState({
        listSpecialties: allSpecialties,
      });
    }
  };

  render() {
    let { listSpecialties } = this.state;

    return (
      <div className="manage-specialty-modern">
        <div className="page-header">
          <h2 className="page-title">
            <FormattedMessage id="admin.manage-specialty.manage-specialty" />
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
              <div className="col-md-6">
                <div className="form-group">
                  <label className="form-label">
                    <FormattedMessage id="admin.manage-specialty.specialty-name" />
                  </label>
                  <input
                    value={this.state.name}
                    onChange={(event) => this.onChangeInput(event, "name")}
                    type="text"
                    className="form-control modern-input"
                    placeholder="Nhập tên dịch vụ..."
                  />
                </div>
              </div>
            </div>
            <div className="filter-actions">
              <button
                onClick={() => this.handleFilterSpecialties()}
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

        <div className="action-section">
          <div className="action-header">
            <h3 className="section-title">
              <i className="fas fa-cogs"></i>
              Danh sách dịch vụ ({listSpecialties.length})
            </h3>
            <button
              type="button"
              className="btn btn-create"
              onClick={() => {
                this.props.navigate(
                  `/admin-dashboard/manage-specialty/create`,
                  { replace: true }
                );
              }}
            >
              <i className="fas fa-plus-circle"></i>
              <FormattedMessage id="manage-user.btn-create" />
            </button>
          </div>
        </div>

        <div className="specialties-table-section">
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th className="col-number">#</th>
                  <th className="col-image">
                    <FormattedMessage id="admin.manage-specialty.image" />
                  </th>
                  <th className="col-name">
                    <FormattedMessage id="admin.manage-specialty.name" />
                  </th>
                  <th className="col-price">Giá dịch vụ</th>
                  <th className="col-dental">Điều trị răng</th>
                  <th className="col-actions">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {listSpecialties.map((specialty, index) => {
                  return (
                    <tr key={specialty.id} className="table-row">
                      <td className="row-number">{index + 1}</td>
                      <td className="row-image">
                        <div 
                          className="service-image"
                          style={{
                            backgroundImage: `url(${specialty.image})`,
                          }}
                        ></div>
                      </td>
                      <td className="row-name">
                        <div className="service-name">
                          {specialty.name}
                        </div>
                      </td>
                      <td className="row-price">
                        <span className="price-badge">
                          {formatCurrency(specialty.price)}
                        </span>
                      </td>
                      <td className="row-dental">
                        <span className={`dental-status ${specialty.isDental ? 'dental-yes' : 'dental-no'}`}>
                          {specialty.isDental ? "Có" : "Không"}
                        </span>
                      </td>
                      <td className="row-actions">
                        <div className="action-buttons">
                          <button
                            className="btn-action btn-edit"
                            onClick={() => {
                              this.props.navigate(
                                `/admin-dashboard/manage-specialty/edit/${specialty.id}`,
                                { replace: true }
                              );
                            }}
                            title="Chỉnh sửa"
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            className="btn-action btn-delete"
                            onClick={() => this.handleDeleteSpecialty(specialty.id)}
                            title="Xóa"
                          >
                            <i className="fas fa-trash"></i>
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
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return { language: state.app.language };
};

const mapDispatchToProps = (dispatch) => {
  return {};
};

export default withRouter(
  connect(mapStateToProps, mapDispatchToProps)(ManageSpecialty)
);
