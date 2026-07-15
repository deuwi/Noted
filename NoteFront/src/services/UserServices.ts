import axiosInstance from "../configuration/axiosConf";

export interface UserData {
  userId: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  email: string;
  displayName?: string;
  photoURL?: string;
}

class UserServices {
  // Créer ou mettre à jour un utilisateur dans le backend via le token Firebase
  async createOrUpdateUser(_userData: CreateUserRequest): Promise<UserData> {
    try {
      const idToken = localStorage.getItem("authToken");
      if (!idToken) {
        throw new Error("No auth token available");
      }

      const response = await axiosInstance.post("/api/auth/verify", {
        token: idToken,
      });
      return response.data.user;
    } catch (error) {
      console.error(
        "Erreur lors de la création/mise à jour de l'utilisateur:",
        error
      );
      throw error;
    }
  }

  // Récupérer les informations d'un utilisateur
  async getUserInfo(): Promise<UserData> {
    try {
      const response = await axiosInstance.get("/api/user/profile");
      return response.data;
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des informations utilisateur:",
        error
      );
      throw error;
    }
  }

  // Mettre à jour le profil utilisateur
  async updateProfile(updates: Partial<CreateUserRequest>): Promise<UserData> {
    try {
      const payload: { displayName?: string; photoUrl?: string } = {};
      if (updates.displayName !== undefined) {
        payload.displayName = updates.displayName;
      }
      if (updates.photoURL !== undefined) {
        payload.photoUrl = updates.photoURL;
      }

      const response = await axiosInstance.put("/api/user/profile", payload);
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la mise à jour du profil:", error);
      throw error;
    }
  }

  async deleteUser(): Promise<void> {
    try {
      await axiosInstance.delete("/api/user/profile");
    } catch (error) {
      console.error("Erreur lors de la suppression de l'utilisateur:", error);
      throw error;
    }
  }
}

export default new UserServices();
