const RequestUtils = {
  getToken: () => {
    return localStorage.getItem("token");
  },
  getAuthHeader: () => {
    const token = localStorage.getItem("token");
    if (token) return { Authorization: `Bearer ${token}` };
  },
};
export default RequestUtils;
