import { useRef, useState, useEffect } from "react";

import "../scss/MedicalHistory.scss";
import { FormattedMessage } from "react-intl";

import { useHistory } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import EditProfileModal from "./EditProfileModal"
import * as actions from "../../../store/actions";
import { LANGUAGES, CRUD_ACTIONS, CommonUtils } from "../../../utils";

import { Modal } from "reactstrap";
import moment from "moment";

import {
  filterHistoriesPatient
} from "../../../services/userService";

import Lightbox from "react-image-lightbox";
import "react-image-lightbox/style.css"; // This only needs to be imported once in your app
import { toast } from "react-toastify";
import LoadingOverlay from "react-loading-overlay";
import ClimbingBoxLoader from "react-spinners/ClimbingBoxLoader";


export default function MedicalHistory() {

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [patientId, setPatientId] = useState("");
    const [histories, setHistories] = useState([]);
    const [previewImgURL, setPreviewImgURL] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [units, setUnits] = useState([
      {key: "pill", valueVi:"Viên", valueEn:"Pill"},
      {key: "package", valueVi:"Gói", valueEn:"Package"},
      {key: "bottle", valueVi:"Chai", valueEn:"Bottle"},
      {key: "tube", valueVi:"Ống", valueEn:"Tube"},
      {key: "set", valueVi:"Bộ", valueEn:"Set"},
    ]);
    const [isShowLoading, setIsShowLoading] = useState(false);
    
    

    const dispatch = useDispatch();
    let history = useHistory();

    const { isLoggedIn, userInfo, language } = useSelector((state) => ({
      isLoggedIn: state.user.isLoggedIn,
      userInfo: state.user.userInfo,
      language: state.app.language,
    }));

    useEffect(async () => {
      console.log("userInfo",userInfo)
      if(userInfo && userInfo.id){
        setPatientId(userInfo.id)
      }

     await handleFilterHistoriesByDate(userInfo.id,startDate,endDate)

    }, []);

    console.log("userInfo",userInfo)

  const handleOnchangeDate=(event,type)=>{
      if(type=="startDate"){
        setStartDate(event.target.value)
      }else{
        setEndDate(event.target.value)
      }
      if(startDate)console.log("startDate",startDate)
      console.log("endDate",endDate)
  }

  const handleResetDate=async ()=>{
    setStartDate("")
    setEndDate("")

    await handleFilterHistoriesByDate(userInfo.id,"","")
}

const checkValidateInput=()=>{
    if(!startDate){
      if(language=="vi"){
          toast.error("Bạn chưa nhập ngày bắt đầu")
      }else{
        toast.error("You have not entered a start date")
      }
      return false;
    }

    if(!endDate){
      if(language=="vi"){
          toast.error("Bạn chưa nhập ngày kết thúc")
      }else{
        toast.error("You have not entered an end date")
      }
      return false;
    }

    return true;
}

const handleFilterHistoryByDateApply=async ()=>{
  let bool = checkValidateInput();
  if(!bool) return;

  setIsShowLoading(true)

  let data={
    patientId:patientId,
    startDate:startDate,
    endDate:endDate
  }

  let res = await filterHistoriesPatient(data)
  if(res && res.errCode==0){
      setHistories(res.data)
      setIsShowLoading(false)
  }else{
    setIsShowLoading(false)
  }

}

const handleFilterHistoriesByDate=async (patientId,startDate,endDate)=>{
    let data={
      patientId:patientId,
      startDate:startDate,
      endDate:endDate
    }
    let res = await filterHistoriesPatient(data)
    if(res && res.errCode==0){
        console.log("📋 Medical history data:", res.data);
        
        // Debug: Check if files exist in each history item
        res.data.forEach((item, index) => {
          console.log(`History ${index + 1}:`, {
            id: item.id,
            hasFiles: !!item.files,
            filesLength: item.files ? item.files.length : 0,
            createdAt: item.createdAt
          });
        });
        
        setHistories(res.data)
    } else {
        console.error("❌ Error fetching medical history:", res);
        toast.error("Không thể tải lịch sử khám bệnh!");
    }
}

const openPreviewImage = (item) => {
  console.log("🔍 Opening preview for item:", item);
  
  if(!item.files){
    toast.error("Không có hình ảnh hóa đơn để hiển thị!");
    return;
  }

  try {
    console.log("📷 Opening preview for files:", {
      type: typeof item.files,
      length: item.files ? item.files.length : 0,
      preview: item.files ? item.files.substring(0, 50) : 'null'
    });
    
    // Backend now always returns base64 string
    let imageDataUrl = "";
    
    if (item.files.startsWith('data:')) {
      // Already a data URL
      imageDataUrl = item.files;
    } else {
      // Base64 string, add data URL prefix
      imageDataUrl = `data:image/jpeg;base64,${item.files}`;
    }
    
    console.log("📷 Created data URL:", {
      length: imageDataUrl.length,
      isValid: imageDataUrl.startsWith('data:image/'),
      preview: imageDataUrl.substring(0, 100)
    });
    
    if(imageDataUrl && imageDataUrl.length > 100 && imageDataUrl.startsWith('data:image/')){
      setPreviewImgURL(imageDataUrl);
      setIsOpen(true);
      toast.success("Đã mở hình ảnh hóa đơn!");
    } else {
      console.error("❌ Invalid image data:", {
        length: imageDataUrl.length,
        startsWithData: imageDataUrl.startsWith('data:'),
        preview: imageDataUrl.substring(0, 100)
      });
      toast.error("Dữ liệu hình ảnh không hợp lệ!");
    }
  } catch (error) {
    console.error("❌ Error processing image:", error);
    toast.error("Lỗi khi xử lý hình ảnh: " + error.message);
  }
};

const handleDownloadImage = (item) => {
  console.log("💾 Downloading image for item:", item);
  
  if(!item.files){
    toast.error("Không có hình ảnh hóa đơn để tải xuống!");
    return;
  }

  try {
    console.log("💾 Downloading files:", {
      type: typeof item.files,
      length: item.files ? item.files.length : 0,
      preview: item.files ? item.files.substring(0, 50) : 'null'
    });
    
    // Backend now always returns base64 string
    let downloadUrl = "";
    
    if (item.files.startsWith('data:')) {
      downloadUrl = item.files;
    } else {
      downloadUrl = `data:image/jpeg;base64,${item.files}`;
    }
    
    console.log("💾 Created download URL length:", downloadUrl.length);
    
    if(downloadUrl && downloadUrl.length > 100 && downloadUrl.startsWith('data:image/')){
      // Tạo tên file với thông tin bệnh nhân và ngày khám
      const patientName = item.patientData ? 
        `${item.patientData.lastName}_${item.patientData.firstName}` : 
        'BenhNhan';
      const examDate = moment(item.createdAt).format("DD-MM-YYYY");
      const fileName = `HoaDon_${patientName}_${examDate}.jpg`;
      
      const a = document.createElement('a');
      a.download = fileName;
      a.href = downloadUrl;
      a.click();
      
      toast.success("Đã tải xuống hóa đơn thành công!");
    } else {
      console.error("❌ Invalid download URL:", downloadUrl.substring(0, 100));
      toast.error("Không thể tạo link tải xuống!");
    }
  } catch (error) {
    console.error("❌ Error downloading image:", error);
    toast.error("Lỗi khi tải xuống hình ảnh: " + error.message);
  }
};

const handleGetValueUnit=(unitKey)=>{
    let finded = units.find(item=>item.key==unitKey)
    if(finded){
      if(language=="vi") return finded.valueVi
      else return finded.valueEn
    }
}

  return (
    <LoadingOverlay
    active={isShowLoading}
    spinner={<ClimbingBoxLoader color={"#86e7d4"} size={15} />}
  >
        <div>
            <div class="d-flex justify-content-center">
              <h2><FormattedMessage id="medical-history.title" /></h2>
            </div>
            <div class="row">
                <div class="col-12 mb-20">
                  <h3><FormattedMessage id="medical-history.filters" /></h3>
                </div>
                <div class="col-12 mb-5">
                  <span style={{width:'100px',display:'inline-block'}}><FormattedMessage id="medical-history.from-date" /></span>
                  <input type="date" class="ml-5" value={startDate} onChange={(event)=>handleOnchangeDate(event,"startDate")}/>
                </div>
                <div class="col-12">
                  <span style={{width:'100px',display:'inline-block'}}><FormattedMessage id="medical-history.to-date" /></span>
                  <input type="date" class="ml-5" value={endDate} onChange={(event)=>handleOnchangeDate(event,"endDate")}/>
                </div>
                <div class="col-12 mt-10">
                    <button onClick={()=>handleFilterHistoryByDateApply()} type="button" class="btn btn-primary mr-5"><FormattedMessage id="medical-history.apply" /></button>
                    <button type="button" class="btn btn-primary" onClick={()=>handleResetDate()}><FormattedMessage id="medical-history.reset" /></button>
                </div>
            </div>

            <div class="row">
                <div class="col-12">

                    <table class="table table-hover mt-45" style={{boxShadow: '0 2px 10px rgba(0,0,0,0.1)', borderRadius: '10px', overflow: 'hidden'}}>
                      <thead style={{backgroundColor: '#f8f9fa'}}>
                        <tr>
                          <th scope="col" style={{padding: '15px 10px', fontWeight: 'bold', color: '#495057'}}>#</th>
                          <th scope="col" style={{padding: '15px 10px', fontWeight: 'bold', color: '#495057'}}>
                            <i className="fas fa-calendar-alt" style={{marginRight: '5px', color: '#007bff'}}></i>
                            Ngày khám
                          </th>
                          <th scope="col" class="text-center" style={{padding: '15px 10px', fontWeight: 'bold', color: '#495057'}}>
                            <i className="fas fa-stethoscope" style={{marginRight: '5px', color: '#28a745'}}></i>
                            Lý do khám
                          </th>
                          <th scope="col" class="text-center" style={{padding: '15px 10px', fontWeight: 'bold', color: '#495057'}}>
                            <i className="fas fa-user-md" style={{marginRight: '5px', color: '#17a2b8'}}></i>
                            Bác sĩ
                          </th>
                          <th scope="col" class="text-center" style={{padding: '15px 10px', fontWeight: 'bold', color: '#495057'}}>
                            <i className="fas fa-pills" style={{marginRight: '5px', color: '#fd7e14'}}></i>
                            Đơn thuốc
                          </th>
                          <th scope="col" class="text-center" style={{padding: '15px 10px', fontWeight: 'bold', color: '#495057'}}>
                            <i className="fas fa-comment-medical" style={{marginRight: '5px', color: '#6f42c1'}}></i>
                            Lời khuyên
                          </th>
                          <th scope="col" class="text-center" style={{padding: '15px 10px', fontWeight: 'bold', color: '#495057'}}>
                            <i className="fas fa-check-circle" style={{marginRight: '5px', color: '#28a745'}}></i>
                            Trạng thái
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {
                          histories && histories.length > 0 ? histories.map((item,index)=>{
                            console.log(`🔍 Rendering history item ${index + 1}:`, {
                              id: item.id,
                              hasFiles: !!item.files,
                              filesType: typeof item.files,
                              createdAt: item.createdAt
                            });

                            let drugs = [];
                            try {
                              drugs = item.drugs ? JSON.parse(item.drugs) : [];
                            } catch (error) {
                              console.error("Error parsing drugs:", error);
                              drugs = [];
                            }

                            return(
                              <tr key={item.id || index} style={{
                                borderBottom: '1px solid #dee2e6',
                                transition: 'background-color 0.3s ease'
                              }}
                              onMouseOver={(e) => e.target.parentElement.style.backgroundColor = '#f8f9fa'}
                              onMouseOut={(e) => e.target.parentElement.style.backgroundColor = 'transparent'}
                              >
                                  <th scope="row" style={{padding: '15px 10px', fontWeight: 'bold', color: '#007bff'}}>{index+1}</th>
                                  <td style={{padding: '15px 10px', fontWeight: '500'}}>
                                    <i className="fas fa-calendar" style={{marginRight: '5px', color: '#28a745'}}></i>
                                    {moment(item.createdAt).format("DD/MM/YYYY")}
                                  </td>
                                  <td class="text-center" style={{padding: '15px 10px'}}>{item.reason}</td>
                                  <td class="text-center">
                                      <div class="pointer text-primary" onClick={()=>history.push(`/detail-doctor/${item.doctorId}`)}>{item.doctorDataHistory.lastName} {item.doctorDataHistory.firstName}</div>
                                      <div class="pointer text-primary" onClick={()=>history.push(`/detail-specialty/${item.doctorDataHistory.Doctor_Infor.specialtyId}`)}>{item.doctorDataHistory.Doctor_Infor.specialtyData.name}</div>
                                      {/* <div class="pointer text-primary" onClick={()=>history.push(`/detail-clinic/${item.doctorDataHistory.Doctor_Infor.clinicId}`)}>{item.doctorDataHistory.Doctor_Infor.clinicData.name}</div> */}
                                  </td>
                                  <td>
                                    {drugs && drugs.length > 0 ? (
                                      <div style={{maxHeight:'150px', overflowY: 'auto'}}>
                                        <div style={{
                                          backgroundColor: '#f8f9fa',
                                          padding: '10px',
                                          borderRadius: '8px',
                                          border: '1px solid #dee2e6'
                                        }}>
                                          <h6 style={{color: '#495057', marginBottom: '10px', fontSize: '14px'}}>
                                            <i className="fas fa-pills" style={{marginRight: '5px', color: '#28a745'}}></i>
                                            Đơn thuốc ({drugs.length} loại)
                                          </h6>
                                          {drugs.map((drug, drugIndex)=>{
                                            return(
                                              <div key={drugIndex} style={{
                                                backgroundColor: '#fff',
                                                padding: '8px',
                                                marginBottom: '5px',
                                                borderRadius: '5px',
                                                border: '1px solid #e9ecef',
                                                fontSize: '13px'
                                              }}>
                                                <div style={{fontWeight: 'bold', color: '#007bff'}}>
                                                  {drug.name}
                                                </div>
                                                <div style={{color: '#6c757d'}}>
                                                  Số lượng: <span style={{fontWeight: 'bold'}}>{drug.amount} {handleGetValueUnit(drug.unit)}</span>
                                                </div>
                                                <div style={{color: '#28a745', fontStyle: 'italic'}}>
                                                  {drug.description_usage}
                                                </div>
                                              </div>
                                            )
                                          })}
                                        </div>
                                      </div>
                                    ) : (
                                      <div style={{
                                        textAlign: 'center',
                                        color: '#6c757d',
                                        fontStyle: 'italic',
                                        padding: '20px'
                                      }}>
                                        <i className="fas fa-prescription-bottle" style={{fontSize: '24px', marginBottom: '5px'}}></i>
                                        <br />
                                        Chưa có đơn thuốc
                                      </div>
                                    )}
                                  </td>
                                  <td class="text-center">{item.description}</td>
                                  <td class="text-center">
                                    <div style={{
                                      padding: '10px 15px',
                                      backgroundColor: '#d4edda',
                                      borderRadius: '20px',
                                      border: '1px solid #c3e6cb',
                                      color: '#155724',
                                      fontSize: '14px',
                                      fontWeight: '600',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '8px'
                                    }}>
                                      <i className="fas fa-check-circle" style={{color: '#28a745'}}></i>
                                      Đã khám xong
                                    </div>
                                  </td>
                              </tr>
                            )
                          }) : (
                            <tr>
                              <td colSpan="7" className="text-center" style={{padding: '40px', color: '#6c757d'}}>
                                <div style={{
                                  backgroundColor: '#f8f9fa',
                                  borderRadius: '15px',
                                  padding: '30px',
                                  border: '2px dashed #dee2e6'
                                }}>
                                  <i className="fas fa-calendar-times" style={{fontSize: '48px', marginBottom: '15px', color: '#adb5bd'}}></i>
                                  <h5 style={{color: '#6c757d', marginBottom: '10px'}}>Chưa có lịch sử khám bệnh</h5>
                                  <p style={{color: '#adb5bd', marginBottom: '0'}}>
                                    Bạn chưa có lịch sử khám bệnh nào trong hệ thống.<br/>
                                    Hãy đặt lịch khám để bắt đầu theo dõi sức khỏe của bạn.
                                  </p>
                                </div>
                              </td>
                            </tr>
                          )
                        }
                      
                      </tbody>
                    </table>
                </div>
            </div>

            {isOpen === true && (
            <Lightbox
              mainSrc={previewImgURL}
              onCloseRequest={() => setIsOpen(false)}
            />
          )}
        </div>
    </LoadingOverlay>
  );
}
