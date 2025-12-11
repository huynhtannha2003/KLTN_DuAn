const db = require("../models");
const { Op } = require("sequelize");

let createSpecialty = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (
        !data.name ||
        !data.imageBase64 ||
        !data.descriptionHTML ||
        !data.descriptionMarkdown ||
        data.price === undefined || // kiểm tra price
        data.isDental === undefined // kiểm tra isDental
      ) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter",
        });
      } else {
        await db.Specialty.create({
          name: data.name,
          image: data.imageBase64,
          descriptionHTML: data.descriptionHTML,
          descriptionMarkdown: data.descriptionMarkdown,
          price: data.price,
          isDental: data.isDental,
        });

        resolve({
          errCode: 0,
          errMessage: "Ok!",
        });
      }
    } catch (e) {
      reject(e);
    }
  });
};

let getAllSpecialty = (dataInput) => {
  return new Promise(async (resolve, reject) => {
    try {
      let options = {};

      if (dataInput.limit) options.limit = parseInt(dataInput.limit);

      let data = await db.Specialty.findAll(options);

      if (data && data.length > 0) {
        data.map((item) => {
          item.image = new Buffer(item.image, "base64").toString("binary");
          return item;
        });
      }
      resolve({
        errCode: 0,
        errMessage: "Ok!",
        data,
      });
    } catch (e) {
      reject(e);
    }
  });
};

let getDetailSpecialtyById = (inputId, location) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!inputId || !location) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter",
        });
      } else {
        let data = await db.Specialty.findOne({
          where: { id: inputId },
          attributes: [
            "id",
            "name",
            "descriptionHTML",
            "descriptionMarkdown",
            "image",
            "price", // bổ sung price
            "isDental", // bổ sung isDental
          ],
        });

        if (data) {
          let doctorSpecialty = [];
          if (location === "ALL") {
            doctorSpecialty = await db.Doctor_Infor.findAll({
              where: { specialtyId: inputId },
              attributes: ["doctorId", "provinceId"],
            });
          } else {
            doctorSpecialty = await db.Doctor_Infor.findAll({
              where: { specialtyId: inputId, provinceId: location },
              attributes: ["doctorId", "provinceId"],
            });
          }

          data.doctorSpecialty = doctorSpecialty;
        } else {
          data = {};
        }
        resolve({
          errCode: 0,
          errMessage: "Ok!",
          data,
        });
      }
    } catch (e) {
      reject(e);
    }
  });
};

let filterSpecialties = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      let options = {
        where: {},
        raw: true,
        nest: true,
      };
      let name = data.name;

      if (name) {
        options.where.name = {
          [Op.like]: "%" + name + "%",
        };
      }

      let dataSpecialties = await db.Specialty.findAll(options);

      if (dataSpecialties && dataSpecialties.length > 0) {
        dataSpecialties.map((item) => {
          item.image = new Buffer(item.image, "base64").toString("binary");
          return item;
        });
      }

      resolve({
        errCode: 0,
        errMessage: "Ok!",
        data: dataSpecialties,
      });
    } catch (e) {
      console.log(e);
      reject(e);
    }
  });
};

let deleteSpecialty = (specialtyId) => {
  return new Promise(async (resolve, reject) => {
    try {
      let specialty = await db.Specialty.findOne({
        where: { id: specialtyId },
      });
      if (!specialty) {
        resolve({
          errCode: 2,
          errMessage: `The specialty isn't exist`,
        });
      }
      if (specialty) {
        await db.Specialty.destroy({
          where: { id: specialtyId },
        });
      }
      resolve({
        errCode: 0,
        errMessage: `The specialty is deleted`,
      });
    } catch (e) {
      reject(e);
    }
  });
};

let udateSpecialtyData = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.id) {
        resolve({
          errCode: 2,
          errMessage: "Missing required parameter",
        });
      }
      let specialty = await db.Specialty.findOne({
        where: { id: data.id },
        raw: false,
      });
      if (specialty) {
        specialty.descriptionHTML = data.descriptionHTML;
        specialty.descriptionMarkdown = data.descriptionMarkdown;
        specialty.name = data.name;
        if (data.image) specialty.image = data.image;
        if (data.price !== undefined) specialty.price = data.price; // cập nhật price
        if (data.isDental !== undefined) specialty.isDental = data.isDental; // cập nhật isDental
        await specialty.save();

        resolve({
          errCode: 0,
          message: "Update the specialty succeed!",
        });
      } else {
        resolve({
          errCode: 1,
          errMessage: `Specialty's not found!`,
        });
      }
    } catch (e) {
      reject(e);
    }
  });
};

// API mới cho Chatbot - Tìm kiếm dịch vụ thông minh
let searchServicesForChatbot = (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      console.log("🔍 Chatbot search query:", query);

      // Test database connection first
      console.log("🔗 Testing database connection...");
      const testConnection = await db.sequelize.authenticate();
      console.log("✅ Database connected successfully");

      // Test if Specialty table exists and has data
      console.log("📊 Testing Specialty table...");
      const testCount = await db.Specialty.count();
      console.log("📊 Total specialties in database:", testCount);

      if (testCount === 0) {
        console.log("⚠️ No specialties found in database");
        resolve({
          errCode: 1,
          errMessage: "No specialties found in database",
          data: {
            specialties: [],
            doctors: [],
            searchTerm: query
          }
        });
        return;
      }

      const searchTerm = query ? query.toLowerCase().trim() : "";
      console.log("🔎 Search term:", searchTerm);

      // Kiểm tra nếu là query để lấy tất cả dịch vụ
      const isGetAllQuery = !searchTerm ||
                           searchTerm === "" ||
                           searchTerm === "null" ||
                           searchTerm.includes("tất cả") ||
                           searchTerm.includes("danh sách") ||
                           searchTerm.includes("có những") ||
                           searchTerm === "nha khoa";

      let options = {
        attributes: ['id', 'name', 'price', 'isDental', 'descriptionHTML', 'descriptionMarkdown'],
        order: [['name', 'ASC']],
        raw: true
      };

      if (isGetAllQuery) {
        console.log("📋 Getting ALL services");
        // Lấy tất cả dịch vụ
        options.limit = 50; // Lấy nhiều hơn cho danh sách đầy đủ
      } else {
        console.log("🔍 Searching with specific term:", searchTerm);
        // Tìm kiếm cụ thể
        options.where = {
          [Op.or]: [
            {
              name: {
                [Op.like]: `%${searchTerm}%`
              }
            },
            {
              descriptionHTML: {
                [Op.like]: `%${searchTerm}%`
              }
            },
            {
              descriptionMarkdown: {
                [Op.like]: `%${searchTerm}%`
              }
            }
          ]
        };
        options.limit = 20;
      }

      console.log("🔍 Query options:", JSON.stringify(options, null, 2));

      let specialties = await db.Specialty.findAll(options);
      console.log("📋 Found specialties:", specialties.length);

      if (specialties.length > 0) {
        console.log("📋 Sample specialty:", specialties[0]);
      } else {
        console.log("❌ No specialties found");

        // Fallback: Thử lấy tất cả nếu search không có kết quả
        console.log("🔄 Fallback: Getting all specialties");
        const fallbackOptions = {
          attributes: ['id', 'name', 'price', 'isDental', 'descriptionHTML'],
          order: [['name', 'ASC']],
          limit: 20,
          raw: true
        };

        specialties = await db.Specialty.findAll(fallbackOptions);
        console.log("🔄 Fallback found:", specialties.length, "specialties");
      }

      // Tạm thời bỏ doctors query để tập trung vào specialties
      let doctorsData = [];
      console.log("👨‍⚕️ Skipping doctors query for now, focusing on specialties");

      const result = {
        errCode: 0,
        errMessage: "Search completed",
        data: {
          specialties: specialties,
          doctors: doctorsData,
          searchTerm: searchTerm
        }
      };

      console.log("✅ Final result:", JSON.stringify(result, null, 2));
      resolve(result);

    } catch (e) {
      console.error("Search services error:", e);
      reject(e);
    }
  });
};

module.exports = {
  createSpecialty,
  getAllSpecialty,
  getDetailSpecialtyById,
  filterSpecialties,
  deleteSpecialty,
  udateSpecialtyData,
  searchServicesForChatbot,
};
