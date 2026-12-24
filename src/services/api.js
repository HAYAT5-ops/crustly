
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the correct token based on the requested API route.
api.interceptors.request.use(
  (config) => {
    const isAdminRequest = config.url?.startsWith("/admin");

    const token = isAdminRequest
      ? localStorage.getItem("crustlyAdminToken")
      : localStorage.getItem("crustlyCustomerToken") ||
        sessionStorage.getItem("crustlyCustomerToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid sessions.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (window.location.pathname.startsWith("/admin")) {
        localStorage.removeItem("crustlyAdminToken");
        localStorage.removeItem("crustlyAdminUser");
        window.location.assign("/admin/login");
      } else {
        localStorage.removeItem("crustlyCustomerToken");
        localStorage.removeItem("crustlyCustomerUser");
        sessionStorage.removeItem("crustlyCustomerToken");
        sessionStorage.removeItem("crustlyCustomerUser");
      }
    }

    return Promise.reject(error);
  }
);

// CUSTOMER AUTHENTICATION
export const registerCustomer = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const loginCustomer = async (email, password) => {
  const response = await api.post("/auth/login", {
    email,
    password,
  });

  return response.data;
};

// ADMIN LOGIN
export const loginAdmin = async (email, password) => {
  const response = await api.post("/auth/login", {
    email,
    password,
  });

  return response.data;
};

// ADMIN DASHBOARD APIs
export const getDashboardSummary = () =>
  api.get("/admin/dashboard/summary");

export const getRevenueAnalytics = () =>
  api.get("/admin/dashboard/revenue");

export const getRecentOrders = () =>
  api.get("/admin/dashboard/recent-orders");

export const getTopProducts = () =>
  api.get("/admin/dashboard/top-products");

export default api;
