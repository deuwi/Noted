import axios from "axios";

// Create axios instance with default configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL_API || "http://localhost:8080",
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem("authToken");
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Don't set Content-Type for FormData (let browser set it with boundary)
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    const url = error.config?.url;
    
    if (status === 401) {
      console.warn("⚠️ 401 Unauthorized - Token may be invalid or expired");
      
      // Token expired or invalid
      const originalRequest = error.config;

      // Don't retry if already retried
      if (originalRequest._retry) {
        console.log("Already retried, rejecting...");
        return Promise.reject(error);
      }

      // Try to refresh token before redirecting
      try {
        console.log("🔄 Attempting to refresh token...");
        const { default: UserAuthServices } = await import(
          "../services/FirebaseAuth"
        );
        await UserAuthServices.refreshToken();

        // Retry the original request with new token
        const newToken = localStorage.getItem("authToken");
        if (newToken) {
          console.log("✅ Token refreshed, retrying request...");
          originalRequest._retry = true;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error("❌ Token refresh failed:", refreshError);
        // Only redirect to login if refresh fails and we're not already there
        if (!window.location.pathname.includes('/login')) {
          console.log("Redirecting to login...");
          localStorage.removeItem("authToken");
          localStorage.removeItem("token");
          localStorage.removeItem("googleAccessToken");
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
