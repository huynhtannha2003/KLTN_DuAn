import specialtyService from "../services/specialtyService";

let createSpecialty = async (req, res) => {
  try {
    let infor = await specialtyService.createSpecialty(req.body);
    return res.status(200).json(infor);
  } catch (e) {
    console.log(e);
    return res.status(200).json({
      errCode: -1,
      errMessage: "Error from server",
    });
  }
};

let getAllSpecialty = async (req, res) => {
  try {
    let infor = await specialtyService.getAllSpecialty(req.body);
    return res.status(200).json(infor);
  } catch (e) {
    console.log(e);
    return res.status(200).json({
      errCode: -1,
      errMessage: "Error from server",
    });
  }
};

let getDetailSpecialtyById = async (req, res) => {
  try {
    let infor = await specialtyService.getDetailSpecialtyById(
      req.query.id,
      req.query.location
    );
    return res.status(200).json(infor);
  } catch (e) {
    console.log(e);
    return res.status(200).json({
      errCode: -1,
      errMessage: "Error from server",
    });
  }
};

let filterSpecialties = async (req, res) => {
  try {
    let infor = await specialtyService.filterSpecialties(req.body);
    return res.status(200).json(infor);
  } catch (e) {
    console.log(e);
    return res.status(200).json({
      errCode: -1,
      errMessage: "Error from server",
    });
  }
};

let deleteSpecialty = async (req, res) => {
  try {
    let infor = await specialtyService.deleteSpecialty(req.query.id);
    return res.status(200).json(infor);
  } catch (e) {
    console.log(e);
    return res.status(200).json({
      errCode: -1,
      errMessage: "Error from server",
    });
  }
};

let udateSpecialtyData = async (req, res) => {
  try {
    let infor = await specialtyService.udateSpecialtyData(req.body);
    return res.status(200).json(infor);
  } catch (e) {
    console.log(e);
    return res.status(200).json({
      errCode: -1,
      errMessage: "Error from server",
    });
  }
};


// Controller cho Chatbot API
let searchServicesForChatbot = async (req, res) => {
  try {
    console.log("🎯 Controller received request:", req.query, req.body);
    let query = req.query.q || req.body.query;
    console.log("🎯 Controller query:", query);

    let infor = await specialtyService.searchServicesForChatbot(query);
    console.log("🎯 Controller service result:", infor);

    return res.status(200).json(infor);
  } catch (e) {
    console.error("❌ Controller error:", e);
    console.error("❌ Error stack:", e.stack);
    return res.status(200).json({
      errCode: -1,
      errMessage: "Error from server: " + e.message,
    });
  }
};

module.exports = {
  createSpecialty: createSpecialty,
  getAllSpecialty: getAllSpecialty,
  getDetailSpecialtyById: getDetailSpecialtyById,
  filterSpecialties:filterSpecialties,
  deleteSpecialty:deleteSpecialty,
  udateSpecialtyData:udateSpecialtyData,
  searchServicesForChatbot: searchServicesForChatbot
};
