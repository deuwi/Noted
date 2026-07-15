import axiosInstance from "../configuration/axiosConf";
import { CalendarEvent } from "./GoogleCalendarService";

export interface CalendarEventLink {
  eventId: string;
  googleEventId: string;
  summary: string;
  description?: string;
  startDateTime?: string;
  endDateTime?: string;
  location?: string;
  htmlLink: string;
  noteId?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface LinkEventToNotePayload {
  googleEventId: string;
  summary: string;
  description?: string;
  startDateTime?: string;
  endDateTime?: string;
  location?: string;
  htmlLink: string;
  noteId?: string;
}

class CalendarBackendService {
  /**
   * Lie un événement Google Calendar à une note dans le backend
   */
  static async linkEventToNote(
    event: CalendarEvent,
    noteId?: string
  ): Promise<CalendarEventLink> {
    console.log("🔗 Linking event to note:", { 
      eventId: event.id, 
      noteId, 
      eventSummary: event.summary 
    });
    console.log("🔑 Auth token present:", !!localStorage.getItem("authToken"));
    
    const payload: LinkEventToNotePayload = {
      googleEventId: event.id,
      summary: event.summary,
      description: event.description,
      startDateTime: event.start.dateTime || event.start.date,
      endDateTime: event.end.dateTime || event.end.date,
      location: event.location,
      htmlLink: event.htmlLink,
      noteId: noteId,
    };

    try {
      const response = await axiosInstance.post<CalendarEventLink>(
        "/api/calendar/link",
        payload
      );
      console.log("✅ Event linked successfully:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error linking event:", error);
      throw error;
    }
  }

  /**
   * Délie un événement d'une note
   */
  static async unlinkEventFromNote(eventId: string): Promise<void> {
    await axiosInstance.put(`/api/calendar/unlink/${eventId}`);
  }

  /**
   * Récupère tous les événements liés à une note
   */
  static async getEventsByNoteId(noteId: string): Promise<CalendarEventLink[]> {
    const response = await axiosInstance.get<CalendarEventLink[]>(
      `/api/calendar/note/${noteId}`
    );
    return response.data;
  }

  /**
   * Récupère tous les événements de l'utilisateur
   */
  static async getUserEvents(): Promise<CalendarEventLink[]> {
    const response = await axiosInstance.get<CalendarEventLink[]>(
      "/api/calendar/user"
    );
    return response.data;
  }

  /**
   * Récupère un événement par son Google Event ID
   */
  static async getEventByGoogleId(
    googleEventId: string
  ): Promise<CalendarEventLink | null> {
    console.log("🔍 Fetching event by Google ID:", googleEventId);
    console.log("🔑 Auth token present:", !!localStorage.getItem("authToken"));
    
    try {
      const response = await axiosInstance.get<CalendarEventLink>(
        `/api/calendar/google/${googleEventId}`
      );
      console.log("✅ Event found:", response.data);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.log("ℹ️ Event not found (404)");
        return null;
      }
      console.error("❌ Error fetching event:", error);
      throw error;
    }
  }

  /**
   * Supprime un événement du backend
   */
  static async deleteEvent(eventId: string): Promise<void> {
    await axiosInstance.delete(`/api/calendar/${eventId}`);
  }

  /**
   * Vérifie si un événement Google est déjà lié à une note
   */
  static async isEventLinked(googleEventId: string): Promise<boolean> {
    const event = await this.getEventByGoogleId(googleEventId);
    return event !== null && event.noteId !== undefined && event.noteId !== null;
  }

  /**
   * Met à jour le lien d'un événement existant vers une nouvelle note
   */
  static async updateEventNoteLink(
    googleEventId: string,
    noteId: string | undefined
  ): Promise<CalendarEventLink> {
    // Récupérer l'événement existant depuis Google Calendar
    const existingEvent = await this.getEventByGoogleId(googleEventId);
    
    if (!existingEvent) {
      throw new Error("Event not found in backend");
    }

    // Mettre à jour en utilisant linkEventToNote (qui fait un upsert)
    const payload: LinkEventToNotePayload = {
      googleEventId: existingEvent.googleEventId,
      summary: existingEvent.summary,
      description: existingEvent.description,
      startDateTime: existingEvent.startDateTime,
      endDateTime: existingEvent.endDateTime,
      location: existingEvent.location,
      htmlLink: existingEvent.htmlLink,
      noteId: noteId,
    };

    const response = await axiosInstance.post<CalendarEventLink>(
      "/api/calendar/link",
      payload
    );
    return response.data;
  }
}

export default CalendarBackendService;
