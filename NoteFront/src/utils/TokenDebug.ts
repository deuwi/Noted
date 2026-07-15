const TokenDebug = {
  logTokenInfo: () => {
    const authToken = localStorage.getItem("authToken");
    const token = localStorage.getItem("token");

    console.log("=== TOKEN DEBUG ===");
    console.log("authToken exists:", !!authToken);
    console.log("token exists:", !!token);
    console.log("authToken length:", authToken?.length || 0);
    console.log("token length:", token?.length || 0);
    console.log("Tokens match:", authToken === token);

    if (authToken) {
      try {
        // Decode JWT payload (without verification)
        const payload = JSON.parse(atob(authToken.split(".")[1]));
        console.log("Token payload:", {
          userId: payload.user_id,
          email: payload.email,
          exp: new Date(payload.exp * 1000),
          iat: new Date(payload.iat * 1000),
          isExpired: payload.exp * 1000 < Date.now(),
        });
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }
    console.log("==================");
  },

  checkTokenExpiry: (): boolean => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return true;

    try {
      const payload = JSON.parse(atob(authToken.split(".")[1]));
      return payload.exp * 1000 < Date.now();
    } catch (error) {
      return true;
    }
  },
};

// Make it available globally for debugging
(window as any).TokenDebug = TokenDebug;

export default TokenDebug;
