import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { firebaseConfig } from "../config/firebase";
import UserServices from "./UserServices";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Ajouter les scopes Calendar comme optionnels lors de la connexion initiale
googleProvider.addScope("https://www.googleapis.com/auth/calendar.readonly");
googleProvider.addScope("https://www.googleapis.com/auth/calendar.events");

// Provider séparé pour Google Calendar avec les scopes spécifiques
const googleCalendarProvider = new GoogleAuthProvider();
googleCalendarProvider.addScope("https://www.googleapis.com/auth/calendar.readonly");
googleCalendarProvider.addScope("https://www.googleapis.com/auth/calendar.events");

class UserAuthServices {
  static async signInWithGooglePopup(
    redirectPath: string = "/"
  ): Promise<void> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Get the ID token for backend authentication
      const idToken = await user.getIdToken();

      // Store the tokens for API requests
      localStorage.setItem("authToken", idToken);
      localStorage.setItem("token", idToken);

      // Get OAuth access token for Google APIs (if granted)
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const accessToken = credential?.accessToken;
      if (accessToken) {
        localStorage.setItem("googleAccessToken", accessToken);
        console.log("Google Calendar access token stored");
      }

      // Créer ou mettre à jour l'utilisateur dans le backend
      try {
        await UserServices.createOrUpdateUser({
          email: user.email || "",
          displayName: user.displayName || undefined,
          photoURL: user.photoURL || undefined,
        });
        console.log("Utilisateur créé/mis à jour dans le backend");
      } catch (backendError) {
        console.error(
          "Erreur lors de la création de l'utilisateur dans le backend:",
          backendError
        );
        // Ne pas bloquer la connexion si le backend échoue
      }

      // Redirect to the specified path
      window.location.href = redirectPath;
    } catch (error) {
      console.error("Error signing in with Google:", error);
      throw error;
    }
  }

  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
      localStorage.removeItem("authToken");
      localStorage.removeItem("token");
      localStorage.removeItem("googleAccessToken");
      window.location.href = "/login";
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  }

  static onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, callback);
  }

  static getCurrentUser(): User | null {
    return auth.currentUser;
  }

  static async getIdToken(): Promise<string | null> {
    const user = auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
    return null;
  }

  static getGoogleAccessToken(): string | null {
    return localStorage.getItem("googleAccessToken");
  }

  /**
   * Supprime le token d'accès Google (utilisé quand le token est invalide)
   */
  static removeGoogleAccessToken(): void {
    localStorage.removeItem("googleAccessToken");
    console.log("🗑️ Google access token removed");
  }

  /**
   * Demande les permissions Google Calendar uniquement
   * À appeler sur la page du calendrier
   */
  static async requestCalendarPermissions(): Promise<boolean> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.error("No user currently signed in");
        return false;
      }

      console.log("🔐 Current user before calendar permissions:", currentUser.email);
      console.log("🔑 Current auth token exists:", !!localStorage.getItem("authToken"));

      // Utiliser signInWithPopup avec le provider Calendar
      // mais forcer la sélection de compte pour réutiliser le compte actuel
      googleCalendarProvider.setCustomParameters({
        prompt: 'consent', // Force le consent screen pour les nouveaux scopes
        login_hint: currentUser.email || '' // Suggère le compte actuel
      });

      const result = await signInWithPopup(auth, googleCalendarProvider);
      
      console.log("✅ Calendar permissions popup completed");
      console.log("👤 User after permissions:", result.user.email);
      console.log("🆔 UIDs match:", currentUser.uid === result.user.uid);

      // Get OAuth access token for Google Calendar APIs
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const accessToken = credential?.accessToken;

      if (accessToken) {
        localStorage.setItem("googleAccessToken", accessToken);
        console.log("📅 Google Calendar access token stored");
        
        // Remettre à jour le token d'authentification si nécessaire
        const idToken = await result.user.getIdToken();
        const oldToken = localStorage.getItem("authToken");
        localStorage.setItem("authToken", idToken);
        localStorage.setItem("token", idToken);
        
        console.log("🔄 Auth token updated");
        console.log("🔑 Token changed:", oldToken !== idToken);
        console.log("✅ Google Calendar permissions granted successfully");
        
        return true;
      }
      
      console.warn("⚠️ No access token received");
      return false;
    } catch (error) {
      console.error("❌ Error requesting calendar permissions:", error);
      // Si l'utilisateur annule, on ne veut pas bloquer l'app
      if ((error as any)?.code === 'auth/popup-closed-by-user') {
        console.log("🚫 User cancelled calendar permission request");
        return false;
      }
      throw error;
    }
  }

  /**
   * Vérifie si l'utilisateur a accordé les permissions Calendar
   */
  static hasCalendarPermissions(): boolean {
    return !!localStorage.getItem("googleAccessToken");
  }

  static async refreshToken(): Promise<void> {
    const user = auth.currentUser;
    if (user) {
      try {
        const idToken = await user.getIdToken(true); // Force refresh
        localStorage.setItem("authToken", idToken);
        localStorage.setItem("token", idToken);
      } catch (error) {
        console.error("Error refreshing token:", error);
        // If refresh fails, sign out user
        await this.signOut();
      }
    }
  }

  static setupTokenRefresh(): void {
    // Refresh token every 50 minutes (Firebase tokens expire after 1 hour)
    setInterval(() => {
      this.refreshToken();
    }, 50 * 60 * 1000);
  }
}

export default UserAuthServices;
