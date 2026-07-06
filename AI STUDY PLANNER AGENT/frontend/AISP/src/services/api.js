import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const uploadPDF = (formData) => API.post("/upload", formData);
export const generatePlan = (data) => API.post("/plan", data);
export const getPlans = () => API.get("/plan");
export const getPlan = (id) => API.get(`/plan/${id}`);
export const updateProgress = (id, progress) =>
  API.put(`/plan/${id}/progress`, { progress });
export const deletePlan = (id) => API.delete(`/plan/${id}`);
