import axios from "../axios";

const filterSpecialties = (data) => {
    return axios.post("/api/filter-specialties", data);
};

const udateSpecialtyData = (data) => {
    return axios.post("/api/edit-specialty", data);
};

const getDetailSpecialtyById = (data) => {
    return axios.get(
      `/api/get-detail-specialty-by-id?id=${data.id}&location=ALL`
    );
};

const deleteSpecialty = (data) => {
  return axios.get(
    `/api/delete-specialty?id=${data.id}`
  );
};


// API cho Chatbot
const searchServicesForChatbot = (query) => {
    return axios.get(`/api/chatbot/search-services?q=${encodeURIComponent(query)}`);
};

export {
    filterSpecialties,
    udateSpecialtyData,
    getDetailSpecialtyById,
    deleteSpecialty,
    searchServicesForChatbot
};
