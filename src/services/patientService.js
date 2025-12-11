import { Op } from "sequelize";
import db from "../models/index";
require("dotenv").config();
import emailService from "./emailService";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
const salt = bcrypt.genSaltSync(10);
let buildUrlEmail = (doctorId, token) => {
  let result = `${process.env.URL_REACT}/verify-booking?token=${token}&doctorId=${doctorId}`;

  return result;
};
let hashUserPassword = (password) => {
  return new Promise(async (resolve, reject) => {
    try {
      let hashPassword = await bcrypt.hashSync(password, salt);
      resolve(hashPassword);
    } catch (e) {
      reject(e);
    }
  });
};
let postBookAppointment = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (
        !data.email ||
        !data.doctorId ||
        !data.timeType ||
        !data.date ||
        !data.patientName
      ) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter",
        });
        return;
      } else {
        // If specialtyId is not provided by the frontend (profile view),
        // try to infer it from the doctor's stored information so booking
        // still succeeds.
        if (!data.specialtyId) {
          try {
            const doctorInfor = await db.Doctor_Infor.findOne({
              where: { doctorId: data.doctorId },
              raw: true,
            });
            if (doctorInfor && doctorInfor.specialtyId) {
              data.specialtyId = doctorInfor.specialtyId;
            }
          } catch (err) {
            console.log("Unable to infer specialtyId for doctor:", err);
          }
        }
        // check limit booking on table schedule
        let schedule = await db.Schedule.findOne({
          where: {
            date: data.date,
            timeType: data.timeType,
            doctorId: data.doctorId,
          },
          raw: false,
        });

        let token = uuidv4();
        if (!data.statusId) {
          try {
            // Gửi email nhưng không ảnh hưởng đến việc đặt lịch
            let emailSent = await emailService.sendSimpleEmail({
              receiverEmail: data.email,
              patientName: data.patientName,
              time: data.timeString,
              doctorName: data.doctorName,
              language: data.language,
              redirectLink: buildUrlEmail(data.doctorId, token),
            });

            if (!emailSent) {
              console.log("Không thể gửi email xác nhận, nhưng vẫn tiếp tục đặt lịch");
            }
          } catch (emailError) {
            console.log("Lỗi khi gửi email:", emailError);
            // Vẫn tiếp tục đặt lịch ngay cả khi gửi email thất bại
          }
        }

        // upsert patient
        let user = await db.User.findOne({
          where: { email: data.email },
          defaults: {
            email: data.email,
            roleId: "R3",
            gender: data.selectedGender,
            address: data.address,
            firstName: data.patientName,
          },
        });

        if (user) {
          // Create a booking record with specialtyId
          await db.Booking.create({
            statusId: data.statusId ? data.statusId : "S1",
            doctorId: data.doctorId,
            specialtyId: data.specialtyId, // Bổ sung specialtyId
            patientId: user.id,
            date: data.date,
            timeType: data.timeType,
            token: token,
            patientName: data.patientName,
            patientPhoneNumber: data.phoneNumber,
            patientAddress: data.address,
            patientReason: data.reason,
            patientGender: data.selectedGender,
            patientBirthday: data.date,
          });
        } else {
          // Hash password
          let hashPasswordFromBcrypt = await hashUserPassword(
            data.password || "123456aA@"
          );

          // Create new user
          const newUser = await db.User.create({
            email: data.email,
            password: hashPasswordFromBcrypt,
            firstName: data.firstName,
            lastName: data.lastName,
            address: data.address,
            phonenumber: data.phoneNumber,
            gender: data.selectedGender,
            roleId: data.roleId || "R3",
            positionId: data.positionId || null,
            image: null,
            status: data.status ? data.status : 0,
            medicalHistoryHTML: data.medicalHistoryHTML || "**Chưa cập nhật**",
            medicalHistoryMarkdown:
              data.medicalHistoryMarkdown || "**Chưa cập nhật**",
          });

          // Use new user's id as patientId and create a booking record
          await db.Booking.create({
            statusId: data.statusId ? data.statusId : "S1",
            doctorId: data.doctorId,
            specialtyId: data.specialtyId, // Bổ sung specialtyId
            patientId: newUser.id,
            date: data.date,
            timeType: data.timeType,
            token: token,
            patientName: data.patientName,
            patientPhoneNumber: data.phoneNumber,
            patientAddress: data.address,
            patientReason: data.reason,
            patientGender: data.selectedGender,
            patientBirthday: data.date,
          });
        }

        resolve({
          errCode: 0,
          errMessage: "Save infor patient succeed!",
        });
      }
    } catch (e) {
      reject(e);
    }
  });
};
let editBooking = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.id || !data.specialtyId || !data.doctorId) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter",
        });
      } else {
        let booking = await db.Booking.findOne({
          where: { id: data.id },
          raw: false, // Cần raw: false để sử dụng instance.update()
        });

        if (booking) {
          // Cập nhật các thông tin
          booking.statusId = data.statusId || booking.statusId;
          booking.specialtyId = data.specialtyId || booking.specialtyId;
          booking.doctorId = data.doctorId || booking.doctorId;
          booking.patientName = data.patientName || booking.patientName;
          booking.patientPhoneNumber =
            data.patientPhoneNumber || booking.patientPhoneNumber;
          booking.patientAddress =
            data.patientAddress || booking.patientAddress;
          booking.patientReason = data.patientReason || booking.patientReason;
          booking.patientGender = data.patientGender || booking.patientGender;
          booking.patientBirthday =
            data.patientBirthday || booking.patientBirthday;
          booking.date = data.date || booking.date;
          booking.timeType = data.timeType || booking.timeType;

          await booking.save();

          resolve({
            errCode: 0,
            errMessage: "Booking updated successfully!",
          });
        } else {
          resolve({
            errCode: 2,
            errMessage: "Booking not found",
          });
        }
      }
    } catch (e) {
      reject(e);
    }
  });
};

let postVerifyBookAppointment = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.token || !data.doctorId) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter",
        });
      } else {
        let appointment = await db.Booking.findOne({
          where: { doctorId: data.doctorId, token: data.token, statusId: "S1" },
          raw: false,
        });

        if (appointment) {
          appointment.statusId = "S2";
          await appointment.save();
          resolve({
            errCode: 0,
            errMessage: "Update the appointment succeed!",
          });
        } else {
          resolve({
            errCode: 2,
            errMessage: "Appointment has been activated or does not exist!",
          });
        }
      }
    } catch (e) {
      reject(e);
    }
  });
};

let filterHistory = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.patientId) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter",
        });
      } else {
        let startDate = data.startDate ? data.startDate : null;
        let endDate = data.endDate ? data.endDate : null;

        let dataHistories = [];
        if (startDate && endDate) {
          dataHistories = await db.History.findAll({
            where: {
              patientId: data.patientId,
              createdAt: {
                [Op.lt]: new Date(
                  new Date(endDate).getTime() + 60 * 60 * 24 * 1000 - 1
                ),
                [Op.gt]: new Date(startDate),
              },
            },
            order: [["createdAt", "DESC"]],
            include: [
              {
                model: db.User,
                as: "doctorDataHistory",
                attributes: ["id", "email", "firstName", "lastName", "image"],
                include: [
                  {
                    model: db.Doctor_Infor,
                    attributes: ["id", "doctorId", "specialtyId", "clinicId"],
                    include: [
                      {
                        model: db.Specialty,
                        as: "specialtyData",
                        attributes: ["name"],
                      },
                      {
                        model: db.Clinic,
                        as: "clinicData",
                        attributes: ["name"],
                      },
                    ],
                  },
                ],
              },
            ],
            raw: true,
            nest: true,
          });
        } else {
          dataHistories = await db.History.findAll({
            where: {
              patientId: data.patientId,
            },
            order: [["createdAt", "DESC"]],
            include: [
              {
                model: db.User,
                as: "doctorDataHistory",
                attributes: ["id", "email", "firstName", "lastName", "image"],
                include: [
                  {
                    model: db.Doctor_Infor,
                    attributes: ["id", "doctorId", "specialtyId", "clinicId"],
                    include: [
                      {
                        model: db.Specialty,
                        as: "specialtyData",
                        attributes: ["name"],
                      },
                      {
                        model: db.Clinic,
                        as: "clinicData",
                        attributes: ["name"],
                      },
                    ],
                  },
                ],
              },
            ],
            raw: true,
            nest: true,
          });
        }
        // Process image and drugs
        dataHistories = dataHistories.map((history) => {
          console.log("🔍 Processing history item:", {
            id: history.id,
            hasFiles: !!history.files,
            filesType: typeof history.files,
            filesLength: history.files ? history.files.length : 0
          });

          // Convert doctor images from base64 to binary (for display)
          if (history.doctorDataHistory && history.doctorDataHistory.image) {
            try {
              history.doctorDataHistory.image = Buffer.from(
                history.doctorDataHistory.image,
                "base64"
              ).toString("binary");
            } catch (error) {
              console.error("❌ Error processing doctor image:", error);
              history.doctorDataHistory.image = null;
            }
          }

          // Process files - always return as base64 string for consistency
          if (history.files) {
            try {
              let base64String = "";
              
              if (history.files.type === "Buffer") {
                // If it's a Buffer object with data array
                base64String = Buffer.from(history.files.data).toString("base64");
                console.log("✅ Converted Buffer object to base64");
              } else if (typeof history.files === 'string') {
                // If it's already a string, assume it's base64
                base64String = history.files;
                console.log("✅ Files is already a string (base64)");
              } else if (Buffer.isBuffer(history.files)) {
                // If it's a Buffer instance
                base64String = history.files.toString("base64");
                console.log("✅ Converted Buffer instance to base64");
              } else {
                // If it's binary data or other format, try to convert
                base64String = Buffer.from(history.files).toString("base64");
                console.log("✅ Converted unknown format to base64");
              }
              
              history.files = base64String;
              console.log("📷 Final files length:", base64String.length);
              
            } catch (error) {
              console.error("❌ Error processing files:", error);
              console.error("Files data type:", typeof history.files);
              console.error("Files content preview:", history.files ? history.files.toString().substring(0, 100) : 'null');
              history.files = null;
            }
          } else {
            console.log("⚠️ No files found for history:", history.id);
          }

          return history;
        });

        resolve({
          errCode: 0,
          data: dataHistories,
        });
      }
    } catch (e) {
      reject(e);
    }
  });
};
let filterZeroFeeHistory = () => {
  return new Promise(async (resolve, reject) => {
    try {
      // Lấy tất cả các lịch sử với trạng thái chưa thanh toán
      let dataHistories = await db.History.findAll({
        where: {
          paymentStatus: false, // Lọc các lịch sử chưa thanh toán
        },
        order: [["createdAt", "DESC"]],
        include: [
          // Lấy thông tin bác sĩ
          {
            model: db.User,
            as: "doctorDataHistory",
            attributes: ["id", "email", "firstName", "lastName", "image"],
            include: [
              {
                model: db.Doctor_Infor,
                attributes: ["id", "doctorId", "specialtyId", "clinicId"],
                include: [
                  {
                    model: db.Specialty,
                    as: "specialtyData",
                    attributes: ["name"],
                  },
                  {
                    model: db.Clinic,
                    as: "clinicData",
                    attributes: ["name"],
                  },
                ],
              },
            ],
          },
          // Lấy thông tin bệnh nhân
          {
            model: db.User,
            as: "patientData",
            attributes: [
              "id",
              "email",
              "firstName",
              "lastName",
              "address",
              "phonenumber",
              "gender",
            ],
          },
          // Lấy thông tin dịch vụ khám
          {
            model: db.Specialty,
            as: "specialtyDataHistory",
            attributes: ["id", "name", "price"],
          },
          // Lấy thông tin booking
          {
            model: db.Booking,
            as: "bookingData",
            attributes: [
              "id",
              "patientName",
              "patientPhoneNumber",
              "patientAddress",
            ], // Các thuộc tính bạn cần
          },
        ],
        raw: true,
        nest: true,
      });

      // Xử lý hình ảnh và dữ liệu bổ sung
      dataHistories = dataHistories.map((history) => {
        // Tính toán totalFee nếu bằng 0
        if (history.totalFee === 0 || history.totalFee === null) {
          let calculatedFee = 0;

          // Tính từ examinationFee + additionalFee
          if (history.examinationFee > 0 || history.additionalFee > 0) {
            calculatedFee = (history.examinationFee || 0) + (history.additionalFee || 0);
          }
          // Nếu vẫn bằng 0, lấy giá từ specialty
          else if (history.specialtyDataHistory && history.specialtyDataHistory.price > 0) {
            calculatedFee = history.specialtyDataHistory.price;
          }
          // Fallback: giá mặc định
          else {
            calculatedFee = 100000; // 100k VND mặc định
          }

          history.totalFee = calculatedFee;
        }

        // Xử lý hình ảnh bác sĩ
        if (history.doctorDataHistory && history.doctorDataHistory.image) {
          history.doctorDataHistory.image = new Buffer(
            history.doctorDataHistory.image,
            "base64"
          ).toString("binary");
        }

        // Xử lý hình ảnh hóa đơn (nếu có)
        if (history.files && history.files.type === "Buffer") {
          history.files = Buffer.from(history.files.data).toString("binary");
        }

        // Xử lý danh sách thuốc
        if (history.drugs) {
          try {
            history.drugs = JSON.parse(history.drugs);
          } catch (error) {
            console.error("Error parsing drugs JSON:", error);
            history.drugs = [];
          }
        }

        return history;
      });

      resolve({
        errCode: 0,
        data: dataHistories,
      });
    } catch (e) {
      console.error("Error in filterZeroFeeHistory:", e);
      reject({
        errCode: -1,
        errMessage: "Internal server error",
      });
    }
  });
};

// Lấy danh sách hóa đơn của bệnh nhân
let getPatientInvoices = (patientId) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!patientId) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter: patientId",
        });
        return;
      }

      let invoices = await db.Invoice.findAll({
        where: { patientId: patientId },
        order: [["createdAt", "DESC"]],
        include: [
          {
            model: db.User,
            as: "doctorDataInvoice",
            attributes: ["id", "firstName", "lastName"],
            include: [
              {
                model: db.Doctor_Infor,
                attributes: ["specialtyId"],
                include: [
                  {
                    model: db.Specialty,
                    as: "specialtyData",
                    attributes: ["name"],
                  },
                ],
              },
            ],
          },
          {
            model: db.User,
            as: "patientDataInvoice",
            attributes: ["id", "firstName", "lastName", "email", "phonenumber"],
          },
          {
            model: db.Specialty,
            as: "specialtyInvoiceData",
            attributes: ["id", "name"],
          },
        ],
        raw: false,
        nest: true,
      });

      resolve({
        errCode: 0,
        data: invoices,
      });
    } catch (e) {
      reject(e);
    }
  });
};

// Lấy chi tiết hóa đơn theo ID
let getInvoiceById = (invoiceId) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!invoiceId) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter: invoiceId",
        });
        return;
      }

      let invoice = await db.Invoice.findOne({
        where: { id: invoiceId },
        include: [
          {
            model: db.User,
            as: "doctorDataInvoice",
            attributes: ["id", "firstName", "lastName"],
            include: [
              {
                model: db.Doctor_Infor,
                attributes: ["specialtyId"],
                include: [
                  {
                    model: db.Specialty,
                    as: "specialtyData",
                    attributes: ["name"],
                  },
                ],
              },
            ],
          },
          {
            model: db.User,
            as: "patientDataInvoice",
            attributes: ["id", "firstName", "lastName", "email", "phonenumber", "address"],
          },
          {
            model: db.Specialty,
            as: "specialtyInvoiceData",
            attributes: ["id", "name", "price"],
          },
        ],
        raw: false,
        nest: true,
      });

      if (!invoice) {
        resolve({
          errCode: 2,
          errMessage: "Invoice not found",
        });
        return;
      }

      resolve({
        errCode: 0,
        data: invoice,
      });
    } catch (e) {
      reject(e);
    }
  });
};

module.exports = {
  postBookAppointment: postBookAppointment,
  postVerifyBookAppointment: postVerifyBookAppointment,
  filterHistory: filterHistory,
  editBooking: editBooking,
  filterZeroFeeHistory: filterZeroFeeHistory,
  getPatientInvoices: getPatientInvoices,
  getInvoiceById: getInvoiceById,
};
