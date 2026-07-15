import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  List,
  Chip,
  IconButton,
  Tabs,
  Tab,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Badge,
  Fab,
} from "@mui/material";
import {
  Event as EventIcon,
  AccessTime,
  LocationOn,
  OpenInNew,
  Refresh,
  CalendarMonth,
  Link as LinkIcon,
  Edit as EditIcon,
  Description as DescriptionIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import GoogleCalendarService, {
  CalendarEvent,
} from "../../../services/GoogleCalendarService";
import UserAuthServices from "../../../services/FirebaseAuth";
import LinkEventToNoteDialog from "./LinkEventToNoteDialog";
import CreateEventDialog from "./CreateEventDialog";
import CalendarBackendService, { CalendarEventLink } from "../../../services/CalendarBackendService";
import { setNoteSelected } from "../../../store/slice";
import { RootState } from "../../../store/store";

const GoogleCalendar: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const notes = useSelector((state: RootState) => state.notesReducer.notes);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [linkedEvents, setLinkedEvents] = useState<Map<string, CalendarEventLink>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"today" | "week" | "month">("today");
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(true);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Vérifier les permissions au montage
  useEffect(() => {
    const checkPermissions = () => {
      const hasPerms = UserAuthServices.hasCalendarPermissions();
      setHasPermissions(hasPerms);
      setCheckingPermissions(false);
      
      if (!hasPerms) {
        setShowPermissionDialog(true);
      }
    };

    checkPermissions();
  }, []);

  const handleRequestPermissions = async () => {
    try {
      console.log("🎯 Requesting calendar permissions...");
      console.log("👤 Current user:", UserAuthServices.getCurrentUser()?.email);
      console.log("🔑 Auth token before:", !!localStorage.getItem("authToken"));
      
      const granted = await UserAuthServices.requestCalendarPermissions();
      
      console.log("📋 Permissions result:", granted);
      console.log("🔑 Auth token after:", !!localStorage.getItem("authToken"));
      console.log("👤 User still logged in:", !!UserAuthServices.getCurrentUser());
      
      if (granted) {
        setHasPermissions(true);
        setShowPermissionDialog(false);
        console.log("✅ Permissions granted, loading events...");
        loadEvents();
      } else {
        console.warn("⚠️ Permissions not granted");
        setError("Les permissions Google Calendar sont nécessaires pour afficher vos événements.");
      }
    } catch (err) {
      console.error("❌ Error requesting permissions:", err);
      setError("Erreur lors de la demande de permissions. Veuillez réessayer.");
    }
  };

  // Charger les liens événements-notes depuis le backend
  const loadLinkedEvents = async (calendarEvents: CalendarEvent[]) => {
    try {
      const linksMap = new Map<string, CalendarEventLink>();
      
      // Charger les liens pour chaque événement
      await Promise.all(
        calendarEvents.map(async (event) => {
          try {
            const linkedEvent = await CalendarBackendService.getEventByGoogleId(event.id);
            if (linkedEvent && linkedEvent.noteId) {
              linksMap.set(event.id, linkedEvent);
            }
          } catch (err) {
            // Ignorer les erreurs 404 (événement pas encore lié)
            console.debug(`No link found for event ${event.id}`);
          }
        })
      );

      setLinkedEvents(linksMap);
    } catch (err) {
      console.error("Error loading linked events:", err);
    }
  };

  const loadEvents = async () => {
    if (!hasPermissions) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let fetchedEvents: CalendarEvent[] = [];

      switch (activeTab) {
        case "today":
          fetchedEvents = await GoogleCalendarService.getTodayEvents();
          break;
        case "week":
          fetchedEvents = await GoogleCalendarService.getWeekEvents();
          break;
        case "month":
          fetchedEvents = await GoogleCalendarService.getMonthEvents();
          break;
      }

      setEvents(fetchedEvents);
      
      // Charger les liens existants pour ces événements
      await loadLinkedEvents(fetchedEvents);
    } catch (err: any) {
      console.error("Error loading calendar events:", err);
      
      // Vérifier si les permissions ont été supprimées (token invalide)
      if (!UserAuthServices.hasCalendarPermissions()) {
        setHasPermissions(false);
        setError(
          "Vos autorisations Google Calendar ont expiré. Veuillez vous reconnecter."
        );
      } else {
        setError(
          err.response?.data?.error?.message ||
            "Impossible de charger les événements. Veuillez vous reconnecter avec les permissions Google Calendar."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermissions) {
      loadEvents();
    }
  }, [activeTab, hasPermissions]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue as "today" | "week" | "month");
  };

  const formatEventDate = (event: CalendarEvent) => {
    const start = event.start.dateTime || event.start.date;
    const end = event.end.dateTime || event.end.date;

    if (!start) return "Date non spécifiée";

    const startDate = new Date(start);
    const endDate = end ? new Date(end) : null;

    // Événement sur toute la journée
    if (event.start.date) {
      return startDate.toLocaleDateString("fr-FR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }

    // Événement avec heure
    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
    };

    const dateOptions: Intl.DateTimeFormatOptions = {
      weekday: "short",
      month: "short",
      day: "numeric",
    };

    return `${startDate.toLocaleDateString(
      "fr-FR",
      dateOptions
    )} • ${startDate.toLocaleTimeString(
      "fr-FR",
      timeOptions
    )} - ${endDate?.toLocaleTimeString("fr-FR", timeOptions)}`;
  };

  const getEventStatus = (event: CalendarEvent) => {
    const now = new Date();
    const start = new Date(event.start.dateTime || event.start.date || "");
    const end = new Date(event.end.dateTime || event.end.date || "");

    if (now >= start && now <= end) {
      return { label: "En cours", color: "success" as const };
    } else if (now < start) {
      return { label: "À venir", color: "info" as const };
    } else {
      return { label: "Terminé", color: "default" as const };
    }
  };

  const handleOpenLinkDialog = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setLinkDialogOpen(true);
  };

  const handleCloseLinkDialog = () => {
    setLinkDialogOpen(false);
    setSelectedEvent(null);
  };

  const handleEventLinked = async (linkedEvent: CalendarEventLink) => {
    console.log("Event linked:", linkedEvent);
    // Recharger les liens pour mettre à jour l'affichage
    await loadLinkedEvents(events);
  };

  const handleNavigateToNote = (noteId: string) => {
    // Trouver la note correspondante
    const note = notes.find((n) => n.noteId === noteId);
    
    if (note) {
      // Sélectionner la note dans Redux
      dispatch(setNoteSelected(note));
      
      // Déclencher l'événement pour changer d'onglet vers l'éditeur
      const changeTabEvent = new CustomEvent("changeTab", {
        detail: { tab: "editor" },
      });
      window.dispatchEvent(changeTabEvent);
      
      console.log("Navigating to note:", note.name);
    } else {
      console.error("Note not found:", noteId);
      // Fallback: naviguer vers home et laisser le paramètre noteId
      navigate(`/?noteId=${noteId}`);
    }
  };

  const handleEventCreated = async (newEvent: CalendarEvent) => {
    console.log("✅ New event created:", newEvent);
    // Recharger les événements pour inclure le nouvel événement
    await loadEvents();
  };

  const handleOpenDeleteDialog = (event: CalendarEvent) => {
    setEventToDelete(event);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  const handleDeleteEvent = async () => {
    if (!eventToDelete) return;

    setDeleting(true);
    try {
      await GoogleCalendarService.deleteEvent(eventToDelete.id);
      
      // Si l'événement était lié à une note, supprimer le lien dans le backend
      const linkedEvent = linkedEvents.get(eventToDelete.id);
      if (linkedEvent?.eventId) {
        try {
          await CalendarBackendService.unlinkEventFromNote(linkedEvent.eventId);
        } catch (err) {
          console.error("Error unlinking event from backend:", err);
        }
      }

      console.log("✅ Event deleted:", eventToDelete.summary);
      
      // Fermer le dialogue et recharger les événements
      handleCloseDeleteDialog();
      await loadEvents();
      
    } catch (err: any) {
      console.error("Error deleting event:", err);
      setError(
        err.response?.data?.error?.message ||
          "Impossible de supprimer l'événement. Veuillez réessayer."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh",
        padding: theme.spacing(3),
        display: "flex",
        flexDirection: "column",
        gap: theme.spacing(2),
        position: "relative",
      }}
    >
      {/* Permission Dialog */}
      <Dialog
        open={showPermissionDialog}
        onClose={() => setShowPermissionDialog(false)}
      >
        <DialogTitle>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CalendarMonth color="secondary" />
            Accès à Google Calendar
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Pour afficher vos événements Google Calendar, nous avons besoin de votre autorisation.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Nous demanderons uniquement les permissions suivantes :
          </Typography>
          <Box component="ul" sx={{ mt: 1, color: "text.secondary" }}>
            <li>Voir vos événements de calendrier</li>
            <li>Créer et modifier des événements</li>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPermissionDialog(false)}>
            Plus tard
          </Button>
          <Button
            variant="contained"
            onClick={handleRequestPermissions}
            color="secondary"
          >
            Autoriser l'accès
          </Button>
        </DialogActions>
      </Dialog>

      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          <EventIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Google Calendar
        </Typography>
        <IconButton
          onClick={loadEvents}
          disabled={loading}
          title="Actualiser"
          sx={{
            color: theme.palette.secondary.main,
            "&:hover": {
              backgroundColor: theme.palette.action.hover,
            },
          }}
        >
          <Refresh />
        </IconButton>
      </Box>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        sx={{
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Tab label="Aujourd'hui" value="today" />
        <Tab label="Cette semaine" value="week" />
        <Tab label="Ce mois" value="month" />
      </Tabs>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: "auto" }}>
        {checkingPermissions ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
            }}
          >
            <CircularProgress />
          </Box>
        ) : !hasPermissions ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              gap: 2,
            }}
          >
            <CalendarMonth sx={{ fontSize: 64, color: theme.palette.grey[400] }} />
            <Typography variant="h6" color="text.secondary">
              Permissions requises
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Autorisez l'accès à votre Google Calendar pour voir vos événements
            </Typography>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleRequestPermissions}
              startIcon={<CalendarMonth />}
            >
              Autoriser l'accès
            </Button>
          </Box>
        ) : loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
            }}
          >
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={loadEvents}>
                Réessayer
              </Button>
            }
          >
            {error}
          </Alert>
        ) : events.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              color: theme.palette.text.secondary,
            }}
          >
            <EventIcon sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
            <Typography variant="h6">Aucun événement</Typography>
            <Typography variant="body2">
              Aucun événement prévu pour cette période
            </Typography>
          </Box>
        ) : (
          <List sx={{ padding: 0 }}>
            {events.map((event) => {
              const status = getEventStatus(event);
              const linkedEvent = linkedEvents.get(event.id);
              const isLinked = !!linkedEvent?.noteId;

              return (
                <Card
                  key={event.id}
                  sx={{
                    marginBottom: theme.spacing(2),
                    "&:hover": {
                      boxShadow: theme.shadows[4],
                    },
                    border: isLinked ? `2px solid ${theme.palette.secondary.main}` : undefined,
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 1,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 600 }}
                        >
                          {event.summary || "Sans titre"}
                        </Typography>
                        {isLinked && (
                          <Badge badgeContent={<DescriptionIcon sx={{ fontSize: 16 }} />} color="secondary">
                            <Box sx={{ width: 8 }} />
                          </Badge>
                        )}
                      </Box>
                      <Chip
                        label={status.label}
                        color={status.color}
                        size="small"
                      />
                    </Box>

                    {/* Badge note associée */}
                    {isLinked && (
                      <Box sx={{ mb: 1 }}>
                        <Chip
                          icon={<DescriptionIcon />}
                          label="Note associée"
                          size="small"
                          color="secondary"
                          variant="outlined"
                        />
                      </Box>
                    )}

                    {/* Date et heure */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        color: theme.palette.text.secondary,
                        mb: 1,
                      }}
                    >
                      <AccessTime fontSize="small" />
                      <Typography variant="body2">
                        {formatEventDate(event)}
                      </Typography>
                    </Box>

                    {/* Lieu */}
                    {event.location && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          color: theme.palette.text.secondary,
                          mb: 1,
                        }}
                      >
                        <LocationOn fontSize="small" />
                        <Typography variant="body2">
                          {event.location}
                        </Typography>
                      </Box>
                    )}

                    {/* Description */}
                    {event.description && (
                      <Typography
                        variant="body2"
                        sx={{
                          color: theme.palette.text.secondary,
                          mt: 1,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {event.description}
                      </Typography>
                    )}

                    {/* Boutons d'action */}
                    <Box sx={{ display: "flex", gap: 1, mt: 2, flexWrap: "wrap" }}>
                      {isLinked && linkedEvent?.noteId ? (
                        <>
                          <Button
                            size="small"
                            startIcon={<DescriptionIcon />}
                            onClick={() => handleNavigateToNote(linkedEvent.noteId!)}
                            variant="contained"
                            color="secondary"
                          >
                            Ouvrir la note
                          </Button>
                          <Button
                            size="small"
                            startIcon={<EditIcon />}
                            onClick={() => handleOpenLinkDialog(event)}
                            variant="outlined"
                            color="secondary"
                          >
                            Modifier
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="small"
                          startIcon={<LinkIcon />}
                          onClick={() => handleOpenLinkDialog(event)}
                          variant="outlined"
                          color="secondary"
                        >
                          Associer à une note
                        </Button>
                      )}
                      <Button
                        size="small"
                        startIcon={<OpenInNew />}
                        href={event.htmlLink}
                        target="_blank"
                      >
                        Ouvrir dans Google Calendar
                      </Button>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDeleteDialog(event)}
                        sx={{
                          color: theme.palette.error.main,
                          "&:hover": {
                            backgroundColor: theme.palette.error.light + "20",
                          },
                        }}
                        title="Supprimer l'événement"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </List>
        )}
      </Box>

      {/* Link Event to Note Dialog */}
      {selectedEvent && (
        <LinkEventToNoteDialog
          open={linkDialogOpen}
          onClose={handleCloseLinkDialog}
          event={selectedEvent}
          onLinked={handleEventLinked}
        />
      )}

      {/* Create Event Dialog */}
      <CreateEventDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onEventCreated={handleEventCreated}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
      >
        <DialogTitle>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <DeleteIcon color="error" />
            Supprimer l'événement
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Êtes-vous sûr de vouloir supprimer cet événement ?
          </Typography>
          {eventToDelete && (
            <Box
              sx={{
                p: 2,
                bgcolor: theme.palette.background.default,
                borderRadius: 1,
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                {eventToDelete.summary || "Sans titre"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatEventDate(eventToDelete)}
              </Typography>
            </Box>
          )}
          <Alert severity="warning" sx={{ mt: 2 }}>
            Cette action est irréversible. L'événement sera également supprimé de Google Calendar.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={deleting}>
            Annuler
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteEvent}
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {deleting ? "Suppression..." : "Supprimer"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button pour créer un événement */}
      {hasPermissions && !loading && (
        <Fab
          color="secondary"
          aria-label="add"
          onClick={() => setCreateDialogOpen(true)}
          sx={{
            position: "fixed",
            bottom: theme.spacing(4),
            right: theme.spacing(4),
          }}
        >
          <AddIcon />
        </Fab>
      )}
    </Box>
  );
};

export default GoogleCalendar;
