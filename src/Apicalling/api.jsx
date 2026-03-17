import axios from "axios";

export const API_BASE_URL = "https://vltsfs.wb.gov.in/vflsapi/api/v1/";
// export const API_BASE_URL = "http://184.168.124.219:8011/api/v1/";
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add a request interceptor to include the token in all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
