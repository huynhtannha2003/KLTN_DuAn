import { useRef, useState, useEffect } from "react";

import { FormattedMessage } from "react-intl";
import "./Drug.scss";

import { useNavigate  } from "react-router-domv6";
import { useDispatch, useSelector } from "react-redux";

import {
  filterDrugs,
  deleteDrugById,
  editDrug
} from "../../../../services/drugService";

import { toast } from "react-toastify";

export default function Drug(){
  const [drugs, setDrugs] = useState([]);
  const [name, setName] = useState("");

  const { isLoggedIn, userInfo, language } = useSelector((state) => ({
    isLoggedIn: state.user.isLoggedIn,
    userInfo: state.user.userInfo,
    language: state.app.language,
  }));

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(async () => {
    let res = await filterDrugs({name:""})
    if(res) setDrugs(res.reverse())
  }, []);

  const handleOnChangeInput = (event) => {
    let valueInput = event.target.value;
      setName(valueInput)    
  };

  const handleFilter = async ()=>{
    let res = await filterDrugs({name:name})
    if(res) setDrugs(res)
  }

  const handleReload = async ()=>{
      setName('');
    let res = await filterDrugs({name:""})
    if(res) setDrugs(res.reverse())
  }

  const handleDeleteDrug = async (drugId)=>{
    await deleteDrugById(drugId)
    handleReload()
  }

    return (
      <div className="manage-drug-modern">
        <div className="page-header">
          <h2 className="page-title">
            <FormattedMessage id="admin.manage-drug.title" />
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
                    <FormattedMessage id="admin.manage-doctor.name" />
                  </label>
                  <input  
                    type="text" 
                    value={name} 
                    className="form-control modern-input" 
                    placeholder="Nhập tên thuốc..." 
                    onChange={(event) => handleOnChangeInput(event)}
                  />
                </div>
              </div>
            </div>
            <div className="filter-actions">
              <button 
                type="button" 
                className="btn btn-apply" 
                onClick={() => handleFilter()}
              >
                <i className="fas fa-search"></i>
                <FormattedMessage id="medical-history.apply" />
              </button>
              <button 
                type="button" 
                className="btn btn-reset" 
                onClick={() => handleReload()}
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
              <i className="fas fa-pills"></i>
              Danh sách thuốc ({drugs.length})
            </h3>
            <button 
              type="button" 
              className="btn btn-create"
              onClick={() => {navigate(`/admin-dashboard/manage-drug/create`, { replace: true });}}
            >
              <i className="fas fa-plus-circle"></i>
              <FormattedMessage id="admin.manage-drug.btn-create" />
            </button>
          </div>
        </div>

        <div className="drugs-table-section">
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th className="col-number">#</th>
                  <th className="col-name">
                    <FormattedMessage id="admin.manage-doctor.name" />
                  </th>
                  <th className="col-actions">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {drugs.map((drug, index) => {
                  return (
                    <tr key={drug.id} className="table-row">
                      <td className="row-number">{index + 1}</td>
                      <td className="row-name">
                        <div className="drug-info">
                          <i className="fas fa-pills drug-icon"></i>
                          <span className="drug-name">{drug.name}</span>
                        </div>
                      </td>
                      <td className="row-actions">
                        <div className="action-buttons">
                          <button
                            className="btn-action btn-edit"
                            onClick={() => {navigate(`/admin-dashboard/manage-drug/edit/${drug.id}`, { replace: true });}}
                            title="Chỉnh sửa"
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            className="btn-action btn-delete"
                            onClick={() => handleDeleteDrug(drug.id)}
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

