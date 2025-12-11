const db = require("../models");
const moment = require("moment");
const { Sequelize } = require("sequelize");
const { Op } = require("sequelize");

let getRevenueByDateRange = (startDate, endDate) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Kiểm tra input ngày hợp lệ
      if (!startDate || !endDate) {
        return resolve({
          errCode: 1,
          message: "Vui lòng cung cấp ngày bắt đầu và ngày kết thúc",
        });
      }

      // Chuyển đổi ngày về định dạng chuẩn YYYY-MM-DD
      const start = moment(startDate).startOf("day").toDate();
      const end = moment(endDate).endOf("day").toDate();

      // Lấy dữ liệu từ bảng History trong khoảng thời gian với chi tiết
      let histories = await db.History.findAll({
        where: {
          createdAt: {
            [Op.between]: [start, end], // Điều kiện lấy trong khoảng startDate và endDate
          },
          paymentStatus: true, // Chỉ lấy những hóa đơn đã thanh toán
        },
        include: [
          {
            model: db.User,
            as: "patientData",
            attributes: ["firstName", "lastName", "email", "phonenumber", "address"],
          },
          {
            model: db.User,
            as: "doctorDataHistory",
            attributes: ["firstName", "lastName"],
          },
          {
            model: db.Specialty,
            as: "specialtyDataHistory",
            attributes: ["name"],
          },
        ],
        attributes: ["id", "createdAt", "totalFee", "patientId", "doctorId", "specialtyId", "reason", "description"],
        raw: true,
        nest: true,
      });

      // Kiểm tra nếu không có bản ghi nào trong khoảng thời gian
      if (histories.length === 0) {
        return resolve({
          errCode: 0,
          message: "Không có dữ liệu trong khoảng thời gian này.",
          data: [],
        });
      }

      // Tổng hợp doanh thu theo từng ngày với chi tiết hóa đơn
      let revenueByDate = {};
      histories.forEach((item) => {
        const date = moment(item.createdAt).format("YYYY-MM-DD"); // Format ngày
        if (!revenueByDate[date]) {
          revenueByDate[date] = {
            date,
            revenue: 0,
            invoices: []
          };
        }
        revenueByDate[date].revenue += item.totalFee; // Cộng dồn doanh thu theo ngày
        
        // Thêm chi tiết hóa đơn
        revenueByDate[date].invoices.push({
          id: item.id,
          invoiceId: item.id,
          totalFee: item.totalFee,
          totalCost: item.totalFee,
          createdAt: item.createdAt,
          patientName: `${item.patientData?.lastName || ''} ${item.patientData?.firstName || ''}`.trim(),
          patientDataInvoice: {
            firstName: item.patientData?.firstName,
            lastName: item.patientData?.lastName,
            email: item.patientData?.email,
            phonenumber: item.patientData?.phonenumber,
            address: item.patientData?.address,
          },
          doctorDataInvoice: {
            firstName: item.doctorDataHistory?.firstName,
            lastName: item.doctorDataHistory?.lastName,
          },
          specialtyInvoiceData: {
            name: item.specialtyDataHistory?.name,
          },
          reason: item.reason,
          description: item.description,
        });
      });

      // Chuyển dữ liệu từ object sang array
      const result = Object.values(revenueByDate);

      resolve({
        errCode: 0,
        message: "Lấy doanh thu thành công",
        data: result, // Danh sách ngày và doanh thu tương ứng với chi tiết hóa đơn
      });
    } catch (error) {
      console.error("Error in getRevenueByDateRange:", error);
      reject({
        errCode: 500,
        message: "Lỗi máy chủ",
        error,
      });
    }
  });
};

const getWeeklyRevenue = () => {
  return new Promise(async (resolve, reject) => {
    try {
      // Lấy dữ liệu từ bảng History, chỉ lấy các bản ghi có paymentStatus = true
      let histories = await db.History.findAll({
        where: {
          paymentStatus: true, // Chỉ lấy các bản ghi đã thanh toán
        },
        attributes: ["totalFee", "createdAt"], // Chỉ lấy các trường cần thiết
        raw: true,
        nest: true,
      });

      // Kiểm tra nếu không có bản ghi nào với paymentStatus = true
      if (histories.length === 0) {
        return resolve({
          errCode: 0,
          message: "Không có dữ liệu thanh toán trong tuần này.",
          data: { totalWeeklyRevenue: 0 },
        });
      }

      // Format ngày tháng cho dữ liệu
      histories.map((item) => {
        item.createdAt = moment(item.createdAt).format("YYYY-MM-DD");
        return item;
      });

      // Xác định khoảng thời gian 7 ngày trước và ngày hiện tại
      let sixDaysAgo = moment(new Date()).subtract(6, "days").format("YYYY-MM-DD");
      let currentDate = moment(new Date()).format("YYYY-MM-DD");

      // Lọc dữ liệu trong khoảng 7 ngày qua
      histories = histories.filter(
        (item) => item.createdAt >= sixDaysAgo && item.createdAt <= currentDate
      );

      // Tính tổng doanh thu
      let totalWeeklyRevenue = histories.reduce((sum, item) => {
        return sum + parseFloat(item.totalFee || 0);
      }, 0);

      // Trả về kết quả
      resolve({
        errCode: 0,
        data: { totalWeeklyRevenue: totalWeeklyRevenue },
      });
    } catch (error) {
      reject({
        errCode: 500,
        message: "Lỗi máy chủ",
        error,
      });
    }
  });
};


let getTotalNewUserDay = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let currentDate = moment(new Date()).format("YYYY-MM-DD");
      let users = await db.User.findAll({
        // where: { createdAt==currentDate},
        // order: [["createdAt", "DESC"]],
        attributes: ["id", "createdAt"],
        raw: true,
        nest: true,
      });

      users.map((item) => {
        item.createdAt = moment(item.createdAt).format("YYYY-MM-DD");
        return item;
      });
      users = users.filter((item) => item.createdAt == currentDate);

      let totalNewUserDay = users.length;

      resolve({
        errCode: 0,
        data: { totalNewUserDay: totalNewUserDay },
      });
    } catch (e) {
      reject(e);
    }
  });
};

let getTotalHealthAppointmentDone = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let apointmentDones = await db.Booking.findAll({
        where: { statusId: "S3" },
        attributes: ["id", "createdAt", "statusId"],
        raw: true,
        nest: true,
      });

      let totalHealthApointmentDone = apointmentDones.length;

      resolve({
        errCode: 0,
        data: { totalHealthApointmentDone: totalHealthApointmentDone },
      });
    } catch (e) {
      reject(e);
    }
  });
};

let getTotalDoctor = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let doctors = await db.User.findAll({
        where: { roleId: "R2" },
        attributes: ["id", "roleId"],
        raw: true,
        nest: true,
      });

      let totalDoctors = doctors.length;

      resolve({
        errCode: 0,
        data: { totalDoctors: totalDoctors },
      });
    } catch (e) {
      reject(e);
    }
  });
};

let getTopThreeIdDoctorOfTheYear = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let invoices = await db.Invoice.findAll({
        // where: { createdAt:  },
        attributes: [
          "doctorId",
          [
            Sequelize.fn("sum", Sequelize.col("Invoice.totalCost")),
            "total_revenue",
          ],
        ],

        // order: [["Invoice.total_revenue", "DESC"]],
        group: ["Invoice.doctorId"],
        raw: true,
        nest: true,
      });

      //sap xep giam dan
      invoices.sort(function (b, a) {
        return a.total_revenue - b.total_revenue;
      });

      //chi lay ra 3 phan tu dau
      const slicedInvoices = invoices.slice(0, 3);

      resolve({
        errCode: 0,
        data: { invoices: slicedInvoices },
      });
    } catch (e) {
      reject(e);
    }
  });
};
let getTotalRevenueDoctorEachMonthByDoctorId = (doctorId) => {
  return new Promise(async (resolve, reject) => {
    try {
      let invoices = await db.Invoice.findAll({
        where: { doctorId: doctorId },
        attributes: ["id", "doctorId", "totalCost", "createdAt"],
        include: [
          {
            model: db.User,
            as: "doctorDataInvoice",
            attributes: ["firstName", "lastName"],
          },
        ],
        raw: true,
        nest: true,
      });

      invoices.map((item) => {
        item.createdAt = moment(item.createdAt).month();
        //format("YYYY-MM-DD")
        return item;
      });

      let totalRevenueMonth0 = 0;
      let totalRevenueMonth1 = 0;
      let totalRevenueMonth2 = 0;
      let totalRevenueMonth3 = 0;
      let totalRevenueMonth4 = 0;
      let totalRevenueMonth5 = 0;
      let totalRevenueMonth6 = 0;
      let totalRevenueMonth7 = 0;
      let totalRevenueMonth8 = 0;
      let totalRevenueMonth9 = 0;
      let totalRevenueMonth10 = 0;
      let totalRevenueMonth11 = 0;

      invoices.map((item) => {
        // if (item.createdAt === 10) {
        //   totalRevenueMonth10 = totalRevenueMonth10 + parseInt(item.totalCost);
        // }
        switch (item.createdAt) {
          case 0:
            totalRevenueMonth0 = totalRevenueMonth0 + parseInt(item.totalCost);
            break;
          case 1:
            totalRevenueMonth1 = totalRevenueMonth1 + parseInt(item.totalCost);
            break;
          case 2:
            totalRevenueMonth2 = totalRevenueMonth2 + parseInt(item.totalCost);
            break;
          case 3:
            totalRevenueMonth3 = totalRevenueMonth3 + parseInt(item.totalCost);
            break;
          case 4:
            totalRevenueMonth4 = totalRevenueMonth4 + parseInt(item.totalCost);
            break;
          case 5:
            totalRevenueMonth5 = totalRevenueMonth5 + parseInt(item.totalCost);
            break;
          case 6:
            totalRevenueMonth6 = totalRevenueMonth6 + parseInt(item.totalCost);
            break;
          case 7:
            totalRevenueMonth7 = totalRevenueMonth7 + parseInt(item.totalCost);
            break;
          case 8:
            totalRevenueMonth8 = totalRevenueMonth8 + parseInt(item.totalCost);
            break;
          case 9:
            totalRevenueMonth9 = totalRevenueMonth9 + parseInt(item.totalCost);
            break;
          case 10:
            totalRevenueMonth10 =
              totalRevenueMonth10 + parseInt(item.totalCost);
            break;
          case 11:
            totalRevenueMonth11 =
              totalRevenueMonth11 + parseInt(item.totalCost);
            break;
          default:
          // code block
        }
      });

      //   console.log("totalRevenueMonth0", totalRevenueMonth0);
      //   console.log("totalRevenueMonth1", totalRevenueMonth1);
      //   console.log("totalRevenueMonth2", totalRevenueMonth2);
      //   console.log("totalRevenueMonth3", totalRevenueMonth3);
      //   console.log("totalRevenueMonth4", totalRevenueMonth4);

      let dataRevenue12Month = {};
      dataRevenue12Month.revenueMonth0 = totalRevenueMonth0;
      dataRevenue12Month.revenueMonth1 = totalRevenueMonth1;
      dataRevenue12Month.revenueMonth2 = totalRevenueMonth2;
      dataRevenue12Month.revenueMonth3 = totalRevenueMonth3;
      dataRevenue12Month.revenueMonth4 = totalRevenueMonth4;
      dataRevenue12Month.revenueMonth5 = totalRevenueMonth5;
      dataRevenue12Month.revenueMonth6 = totalRevenueMonth6;
      dataRevenue12Month.revenueMonth7 = totalRevenueMonth7;
      dataRevenue12Month.revenueMonth8 = totalRevenueMonth8;
      dataRevenue12Month.revenueMonth9 = totalRevenueMonth9;
      dataRevenue12Month.revenueMonth10 = totalRevenueMonth10;
      dataRevenue12Month.revenueMonth11 = totalRevenueMonth11;

      resolve({
        errCode: 0,
        data: {
          doctorId: doctorId,
          dataRevenue12Month: dataRevenue12Month,
          firstName: invoices[0].doctorDataInvoice.firstName,
          lastName: invoices[0].doctorDataInvoice.lastName,
        },
      });
    } catch (e) {
      reject(e);
    }
  });
};

let getTopThreeDoctorsOfTheYear = () => {
  return new Promise(async (resolve, reject) => {
    try {
      //lay id 3 bac si doanh thu cao nhat
      let resThreeDoctors = await getTopThreeIdDoctorOfTheYear();
      let threeDoctors = [];
      if (resThreeDoctors && resThreeDoctors.errCode === 0) {
        threeDoctors = resThreeDoctors.data.invoices;
        //resThreeDoctors.data.invoices.doctorId
      }

      //lay doanh thu theo 12 thang cua moi bac si

      var RevenueEachMonthOfThreeDoctors = [];

      if (threeDoctors) {
        threeDoctors.map(async (item) => {
          let resRevenueEachMonthOfDoctor =
            await getTotalRevenueDoctorEachMonthByDoctorId(item.doctorId);
          if (
            resRevenueEachMonthOfDoctor &&
            resRevenueEachMonthOfDoctor.errCode === 0
          ) {
            let dataRevenueDoctor = resRevenueEachMonthOfDoctor.data;
            let copy_RevenueEachMonthOfThreeDoctors = [
              ...RevenueEachMonthOfThreeDoctors,
            ];
            RevenueEachMonthOfThreeDoctors = [
              ...copy_RevenueEachMonthOfThreeDoctors,
              dataRevenueDoctor,
            ];
            if (RevenueEachMonthOfThreeDoctors.length === 3) {
              resolve({
                errCode: 0,
                data: {
                  dataRevenueThreeDoctor: RevenueEachMonthOfThreeDoctors,
                },
              });
            }
          }
        });
      }
    } catch (e) {
      reject(e);
    }
  });
};

let getTopFourVipPatient = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let invoices = await db.Invoice.findAll({
        // where: { createdAt:  },
        attributes: [
          "patientId",
          [
            Sequelize.fn("sum", Sequelize.col("Invoice.totalCost")),
            "total_revenue",
          ],
        ],
        include: [
          {
            model: db.User,
            as: "patientDataInvoice",
            attributes: ["firstName", "lastName"],
          },
        ],

        // order: [["Invoice.total_revenue", "DESC"]],
        group: ["Invoice.patientId"],
        raw: true,
        nest: true,
      });

      //sap xep giam dan
      invoices.sort(function (b, a) {
        return a.total_revenue - b.total_revenue;
      });

      //chi lay ra 3 phan tu dau
      const slicedInvoices = invoices.slice(0, 4);

      resolve({
        errCode: 0,
        data: { invoices: slicedInvoices },
      });
    } catch (e) {
      reject(e);
    }
  });
};

let getMonthlyRevenueSpecialty = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let invoices = await db.Invoice.findAll({
        // where: { createdAt>=moment(new Date()).subtract(3, 'days'),createdAt<=(new Date())},
        // order: [["createdAt", "DESC"]],
        attributes: ["specialtyId", "totalCost", "createdAt"],
        include: [
          {
            model: db.Specialty,
            as: "specialtyInvoiceData",
            attributes: ["name"],
          },
        ],
        raw: true,
        nest: true,
      });
      invoices.map((item) => {
        item.createdAt = moment(item.createdAt).format("YYYY-MM-DD");
        return item;
      });
      //   let sixDaysAgo = moment(new Date())
      //     .subtract(6, "days")
      //     .format("YYYY-MM-DD");
      //   let currentDate = moment(new Date()).format("YYYY-MM-DD");
      const startOfMonth = moment(new Date())
        .startOf("month")
        .format("YYYY-MM-DD");
      const endOfMonth = moment(new Date()).endOf("month").format("YYYY-MM-DD");
      invoices = invoices.filter(
        (item) => item.createdAt >= startOfMonth && item.createdAt <= endOfMonth
      );

      let arrSpecialtyId = [];
      invoices.map((item) => {
        if (arrSpecialtyId.includes(item.specialtyId) === false) {
          arrSpecialtyId.push(item.specialtyId);
        }
      });

      let resultMonthlyRevenueSpecialty = [];
      arrSpecialtyId.map((item) => {
        let arr = [];
        let obj = {};
        let totalRevenueMonthly = 0; //luu total revenue month co xuong khop
        arr = invoices.filter((item2) => item2.specialtyId === item);
        arr.map((item3) => {
          totalRevenueMonthly = totalRevenueMonthly + parseInt(item3.totalCost);
        });
        if (arr.length !== 0) {
          obj.totalRevenueMonth = totalRevenueMonthly;
          obj.name = arr[0].specialtyInvoiceData.name;
        }
        resultMonthlyRevenueSpecialty.push(obj);
      });

      resolve({
        errCode: 0,
        data: resultMonthlyRevenueSpecialty,
      });
    } catch (e) {
      reject(e);
    }
  });
};

// API mới để lấy danh sách các ca khám đã hoàn thành
let getHealthAppointmentDoneList = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let appointmentDones = await db.Booking.findAll({
        where: { statusId: "S3" },
        include: [
          {
            model: db.User,
            as: "patientData",
            attributes: ["firstName", "lastName", "email", "address", "gender"],
            include: [
              {
                model: db.Allcode,
                as: "genderData",
                attributes: ["valueEn", "valueVi"],
              },
            ],
          },
          {
            model: db.User,
            as: "doctorData",
            attributes: ["firstName", "lastName"],
          },
          {
            model: db.Allcode,
            as: "timeTypeDataPatient",
            attributes: ["valueEn", "valueVi"],
          },
          {
            model: db.Specialty,
            as: "specialtyData",
            attributes: ["name"],
          },
        ],
        raw: false,
        nest: true,
      });

      resolve({
        errCode: 0,
        data: appointmentDones,
      });
    } catch (e) {
      reject(e);
    }
  });
};

// API mới để lấy danh sách người dùng mới trong ngày
let getNewUsersList = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let currentDate = moment(new Date()).format("YYYY-MM-DD");
      let startOfDay = moment(currentDate).startOf('day').toDate();
      let endOfDay = moment(currentDate).endOf('day').toDate();

      let users = await db.User.findAll({
        where: {
          createdAt: {
            [Op.between]: [startOfDay, endOfDay]
          }
        },
        attributes: {
          exclude: ["password"]
        },
        include: [
          {
            model: db.Allcode,
            as: "genderData",
            attributes: ["valueEn", "valueVi"],
          },
          {
            model: db.Allcode,
            as: "positionData",
            attributes: ["valueEn", "valueVi"],
          }
        ],
        raw: false,
        nest: true,
      });

      // Xử lý hình ảnh nếu có
      if (users && users.length > 0) {
        users = users.map(user => {
          if (user.image) {
            user.image = new Buffer(user.image, 'base64').toString('binary');
          }
          return user;
        });
      }

      resolve({
        errCode: 0,
        data: users,
      });
    } catch (e) {
      reject(e);
    }
  });
};

// API mới để lấy doanh thu của nha sĩ theo khoảng thời gian
let getDoctorRevenueByDateRange = (doctorId, startDate, endDate) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Kiểm tra input hợp lệ
      if (!doctorId || !startDate || !endDate) {
        return resolve({
          errCode: 1,
          message: "Vui lòng cung cấp đầy đủ thông tin",
        });
      }

      // Lấy thông tin nha sĩ
      let doctor = await db.User.findOne({
        where: { id: doctorId, roleId: "R2" },
        attributes: ["id", "firstName", "lastName", "image"],
        raw: true,
      });

      if (!doctor) {
        return resolve({
          errCode: 2,
          message: "Không tìm thấy nha sĩ",
        });
      }

      // Xử lý hình ảnh nếu có
      if (doctor.image) {
        doctor.image = new Buffer(doctor.image, 'base64').toString('binary');
      }

      // Lấy dữ liệu từ bảng History, chỉ lấy các bản ghi có paymentStatus = true và doctorId tương ứng
      let histories = await db.History.findAll({
        where: {
          doctorId: doctorId,
          paymentStatus: true,
        },
        attributes: ["id", "totalFee", "createdAt", "patientId"],
        include: [
          {
            model: db.User,
            as: "patientData",
            attributes: ["firstName", "lastName"],
          },
        ],
        raw: true,
        nest: true,
      });

      // Format ngày tháng cho dữ liệu
      histories = histories.map((item) => {
        return {
          ...item,
          createdAt: moment(item.createdAt).format("YYYY-MM-DD"),
        };
      });

      // Lọc dữ liệu trong khoảng thời gian được chỉ định
      histories = histories.filter(
        (item) => item.createdAt >= startDate && item.createdAt <= endDate
      );

      // Tính tổng doanh thu
      let totalRevenue = histories.reduce((sum, item) => {
        return sum + parseFloat(item.totalFee || 0);
      }, 0);

      // Tạo mảng các ngày trong khoảng thời gian
      let dateRange = [];
      let currentDate = moment(startDate);
      let lastDate = moment(endDate);

      while (currentDate <= lastDate) {
        dateRange.push(currentDate.format("YYYY-MM-DD"));
        currentDate = currentDate.clone().add(1, "days");
      }

      // Tạo dữ liệu doanh thu theo ngày
      let revenueByDate = dateRange.map((date) => {
        // Lọc các bản ghi có ngày tương ứng
        let dayHistories = histories.filter((item) => item.createdAt === date);

        // Tính tổng doanh thu cho ngày này
        let dailyRevenue = dayHistories.reduce((sum, item) => {
          return sum + parseFloat(item.totalFee || 0);
        }, 0);

        return {
          date: date,
          revenue: dailyRevenue,
          details: dayHistories,
        };
      });

      // Lọc chỉ giữ lại những ngày có doanh thu > 0
      revenueByDate = revenueByDate.filter(item => item.revenue > 0);

      // Trả về kết quả
      resolve({
        errCode: 0,
        data: {
          doctor: doctor,
          totalRevenue: totalRevenue,
          revenueByDate: revenueByDate,
        },
      });
    } catch (error) {
      reject({
        errCode: 500,
        message: "Lỗi máy chủ",
        error,
      });
    }
  });
};

module.exports = {
  getWeeklyRevenue: getWeeklyRevenue,
  getTotalNewUserDay: getTotalNewUserDay,
  getTotalHealthAppointmentDone: getTotalHealthAppointmentDone,
  getTotalDoctor: getTotalDoctor,
  getTopThreeDoctorsOfTheYear: getTopThreeDoctorsOfTheYear,
  getTopThreeIdDoctorOfTheYear: getTopThreeIdDoctorOfTheYear,
  getTotalRevenueDoctorEachMonthByDoctorId:
    getTotalRevenueDoctorEachMonthByDoctorId,
  getTopFourVipPatient: getTopFourVipPatient,
  getMonthlyRevenueSpecialty: getMonthlyRevenueSpecialty,
  getRevenueByDateRange: getRevenueByDateRange,
  getHealthAppointmentDoneList: getHealthAppointmentDoneList,
  getNewUsersList: getNewUsersList,
  getDoctorRevenueByDateRange: getDoctorRevenueByDateRange,
};
