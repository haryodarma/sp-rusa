import axiosInstance from './axiosInstance';

// Ambil semua halaman (backend membatasi limit maksimal 100 per request)
const fetchAll = async (url) => {
  const items = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await axiosInstance.get(`${url}?page=${page}&limit=100`);
    const data = res.data.data;
    items.push(...(data.items || []));
    totalPages = data.total_pages || 1;
    page += 1;
  } while (page <= totalPages);
  return items;
};

export const adminService = {
  // --- Gejala ---
  getSymptoms: async () => {
    return fetchAll('/api/symptoms/');
  },
  createSymptom: async (data) => {
    const res = await axiosInstance.post('/api/symptoms/', data);
    return res.data.data;
  },
  updateSymptom: async (id, data) => {
    const res = await axiosInstance.put(`/api/symptoms/${id}`, data);
    return res.data.data;
  },
  deleteSymptom: async (id) => {
    const res = await axiosInstance.delete(`/api/symptoms/${id}`);
    return res.data;
  },

  // --- Penyakit ---
  getDiseases: async () => {
    return fetchAll('/api/diseases/');
  },
  createDisease: async (data) => {
    const res = await axiosInstance.post('/api/diseases/', data);
    return res.data.data;
  },
  updateDisease: async (id, data) => {
    const res = await axiosInstance.put(`/api/diseases/${id}`, data);
    return res.data.data;
  },
  deleteDisease: async (id) => {
    const res = await axiosInstance.delete(`/api/diseases/${id}`);
    return res.data;
  },

  // --- Expert Symptoms (Rule CF) ---
  getRules: async () => {
    return fetchAll('/api/expert-symptoms/');
  },
  createRule: async (data) => {
    const res = await axiosInstance.post('/api/expert-symptoms/', data);
    return res.data.data;
  },
  updateRule: async (id, data) => {
    const res = await axiosInstance.put(`/api/expert-symptoms/${id}`, data);
    return res.data.data;
  },
  deleteRule: async (id) => {
    const res = await axiosInstance.delete(`/api/expert-symptoms/${id}`);
    return res.data;
  },

  // --- Kelola User ---
  getUsers: async () => fetchAll('/api/users/'),
  createUser: async (data) => {
    const res = await axiosInstance.post('/api/users/', data);
    return res.data.data;
  },
  updateUser: async (id, data) => {
    const res = await axiosInstance.put(`/api/users/${id}`, data);
    return res.data.data;
  },
  deleteUser: async (id) => {
    const res = await axiosInstance.delete(`/api/users/${id}`);
    return res.data;
  },

  // --- Data Rusa ---
  getDeers: async () => {
    return fetchAll('/api/deers/');
  },
  createDeer: async (data) => {
    const res = await axiosInstance.post('/api/deers/', data);
    return res.data.data;
  },
  updateDeer: async (id, data) => {
    const res = await axiosInstance.put(`/api/deers/${id}`, data);
    return res.data.data;
  },
  deleteDeer: async (id) => {
    const res = await axiosInstance.delete(`/api/deers/${id}`);
    return res.data;
  },

  // --- Gejala yang Dialami User (Monitoring) ---
  getUserSymptoms: async () => fetchAll('/api/user-symptoms/'),
  getUserSymptomById: async (id) => {
    const res = await axiosInstance.get(`/api/user-symptoms/${id}`);
    return res.data.data;
  },

  // --- Prediksi & Diagnosis (Monitoring) ---
  getPredictions: async () => fetchAll('/api/predictions/'),
  getPredictionById: async (id) => {
    const res = await axiosInstance.get(`/api/predictions/${id}`);
    return res.data.data;
  },
};
