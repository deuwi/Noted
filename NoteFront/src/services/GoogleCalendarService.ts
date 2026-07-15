import axios from "axios";
import UserAuthServices from "./FirebaseAuth";

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
  };
  location?: string;
  htmlLink: string;
  status: string;
}

class GoogleCalendarService {
  private static CALENDAR_API_BASE = "https://www.googleapis.com/calendar/v3";

  /**
   * Récupère le token d'accès Google OAuth depuis localStorage
   */
  private static async getAccessToken(): Promise<string> {
    const token = UserAuthServices.getGoogleAccessToken();
    if (!token) {
      throw new Error(
        "Google access token not found. Please sign in again to grant calendar permissions."
      );
    }
    return token;
  }

  /**
   * Vérifie si l'erreur est une erreur d'authentification OAuth
   */
  private static isAuthError(error: any): boolean {
    const errorMessage = error?.response?.data?.error?.message || error?.message || "";
    return (
      errorMessage.includes("Invalid Credentials") ||
      errorMessage.includes("invalid authentication") ||
      errorMessage.includes("OAuth 2 access token") ||
      error?.response?.status === 401 ||
      error?.response?.status === 403
    );
  }

  /**
   * Gère les erreurs d'authentification en supprimant le token invalide
   */
  private static handleAuthError(): void {
    console.warn("🔐 Token OAuth invalide détecté - Suppression du token");
    UserAuthServices.removeGoogleAccessToken();
  }

  /**
   * Récupère les événements du calendrier principal de l'utilisateur
   * @param maxResults Nombre maximum d'événements à récupérer (défaut: 10)
   * @param timeMin Date de début (ISO 8601, défaut: maintenant)
   * @param timeMax Date de fin (ISO 8601, optionnel)
   */
  static async getEvents(
    maxResults: number = 10,
    timeMin?: string,
    timeMax?: string
  ): Promise<CalendarEvent[]> {
    try {
      const token = await this.getAccessToken();

      const params: any = {
        maxResults,
        orderBy: "startTime",
        singleEvents: true,
        timeMin: timeMin || new Date().toISOString(),
      };

      if (timeMax) {
        params.timeMax = timeMax;
      }

      const response = await axios.get(
        `${this.CALENDAR_API_BASE}/calendars/primary/events`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params,
        }
      );

      return response.data.items || [];
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      if (this.isAuthError(error)) {
        this.handleAuthError();
      }
      throw error;
    }
  }

  /**
   * Récupère les événements d'aujourd'hui
   */
  static async getTodayEvents(): Promise<CalendarEvent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.getEvents(50, today.toISOString(), tomorrow.toISOString());
  }

  /**
   * Récupère les événements de la semaine
   */
  static async getWeekEvents(): Promise<CalendarEvent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return this.getEvents(100, today.toISOString(), nextWeek.toISOString());
  }

  /**
   * Récupère les événements du mois
   */
  static async getMonthEvents(): Promise<CalendarEvent[]> {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    return this.getEvents(200, firstDay.toISOString(), lastDay.toISOString());
  }

  /**
   * Crée un nouvel événement dans le calendrier
   */
  static async createEvent(event: {
    summary: string;
    description?: string;
    start: { dateTime: string };
    end: { dateTime: string };
    location?: string;
  }): Promise<CalendarEvent> {
    try {
      const token = await this.getAccessToken();

      const response = await axios.post(
        `${this.CALENDAR_API_BASE}/calendars/primary/events`,
        event,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error creating calendar event:", error);
      if (this.isAuthError(error)) {
        this.handleAuthError();
      }
      throw error;
    }
  }

  /**
   * Met à jour un événement existant
   */
  static async updateEvent(
    eventId: string,
    event: Partial<CalendarEvent>
  ): Promise<CalendarEvent> {
    try {
      const token = await this.getAccessToken();

      const response = await axios.patch(
        `${this.CALENDAR_API_BASE}/calendars/primary/events/${eventId}`,
        event,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error updating calendar event:", error);
      if (this.isAuthError(error)) {
        this.handleAuthError();
      }
      throw error;
    }
  }

  /**
   * Supprime un événement
   */
  static async deleteEvent(eventId: string): Promise<void> {
    try {
      const token = await this.getAccessToken();

      await axios.delete(
        `${this.CALENDAR_API_BASE}/calendars/primary/events/${eventId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error) {
      console.error("Error deleting calendar event:", error);
      if (this.isAuthError(error)) {
        this.handleAuthError();
      }
      throw error;
    }
  }
}

export default GoogleCalendarService;
