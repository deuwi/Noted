import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Autocomplete,
  Box,
  Typography,
  Chip,
  CircularProgress,
} from "@mui/material";
import { Link as LinkIcon, LinkOff } from "@mui/icons-material";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../../store/store";
import { notesService } from "../../../store/actions";
import CalendarBackendService, {
  CalendarEventLink,
} from "../../../services/CalendarBackendService";
import { CalendarEvent } from "../../../services/GoogleCalendarService";

interface LinkEventToNoteDialogProps {
  open: boolean;
  onClose: () => void;
  event: CalendarEvent;
  onLinked?: (linkedEvent: CalendarEventLink) => void;
}

const LinkEventToNoteDialog: React.FC<LinkEventToNoteDialogProps> = ({
  open,
  onClose,
  event,
  onLinked,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const notesFromStore = useSelector((state: RootState) => state.notesReducer);
  const [selectedNote, setSelectedNote] = useState<TNote | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentLink, setCurrentLink] = useState<CalendarEventLink | null>(
    null
  );

  useEffect(() => {
    if (open) {
      // Ne charger les notes que si elles ne sont pas déjà dans le store
      if (notesFromStore.notes.length === 0) {
        loadNotes();
      }
      checkExistingLink();
    }
  }, [open, event.id]);

  const loadNotes = async () => {
    setLoading(true);
    setError(null);
    try {
      await dispatch(notesService.fetchNotes()).unwrap();
    } catch (err: any) {
      console.error("Error loading notes:", err);
      setError("Impossible de charger les notes. Veuillez vous reconnecter.");
    } finally {
      setLoading(false);
    }
  };

  const checkExistingLink = async () => {
    try {
      const linkedEvent = await CalendarBackendService.getEventByGoogleId(
        event.id
      );
      if (linkedEvent && linkedEvent.noteId) {
        setCurrentLink(linkedEvent);
        // Trouver la note correspondante dans le store
        const linkedNote = notesFromStore.notes.find(
          (n: TNote) => n.noteId === linkedEvent.noteId
        );
        if (linkedNote) {
          setSelectedNote(linkedNote);
        }
      }
    } catch (err: any) {
      // Ignorer les erreurs 404 (événement pas encore lié) et 401 (backend non démarré ou auth)
      const status = err.response?.status;
      if (status !== 404 && status !== 401) {
        console.error("Error checking existing link:", err);
      }
      // Pour les erreurs 401, l'événement n'existe probablement pas encore
      if (status === 401) {
        console.log("Backend not accessible or auth issue, assuming no existing link");
      }
    }
  };

  const handleLink = async () => {
    setSaving(true);
    setError(null);
    try {
      const linkedEvent = await CalendarBackendService.linkEventToNote(
        event,
        selectedNote?.noteId ?? undefined
      );
      setCurrentLink(linkedEvent);
      if (onLinked) {
        onLinked(linkedEvent);
      }
      onClose();
    } catch (err: any) {
      console.error("Error linking event to note:", err);
      setError(
        err.response?.data?.error ||
          "Impossible de lier l'événement à la note"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUnlink = async () => {
    if (!currentLink) return;

    setSaving(true);
    setError(null);
    try {
      await CalendarBackendService.unlinkEventFromNote(currentLink.eventId);
      setCurrentLink(null);
      setSelectedNote(null);
      onClose();
    } catch (err: any) {
      console.error("Error unlinking event:", err);
      setError(
        err.response?.data?.error || "Impossible de délier l'événement"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <LinkIcon />
          Associer à une note
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          {/* Info sur l'événement */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Événement :
            </Typography>
            <Typography variant="body1" fontWeight={600}>
              {event.summary || "Sans titre"}
            </Typography>
          </Box>

          {/* Lien actuel */}
          {currentLink && currentLink.noteId && (
            <Chip
              label={`Lié à : ${selectedNote?.name || "Note inconnue"}`}
              color="success"
              onDelete={handleUnlink}
              deleteIcon={<LinkOff />}
            />
          )}

          {/* Sélecteur de note */}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <Autocomplete
              options={notesFromStore.notes}
              getOptionLabel={(option) => option.name || "Sans titre"}
              value={selectedNote}
              onChange={(_, newValue) => setSelectedNote(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Sélectionner une note"
                  placeholder="Rechercher une note..."
                  variant="outlined"
                />
              )}
              renderOption={(props, option) => (
                <li {...props}>
                  <Box>
                    <Typography variant="body1">{option.name || "Sans titre"}</Typography>
                    {option.content && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: "block",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          maxWidth: 400,
                        }}
                      >
                        {option.content.substring(0, 100)}
                      </Typography>
                    )}
                  </Box>
                </li>
              )}
              noOptionsText="Aucune note trouvée"
            />
          )}

          {/* Message d'erreur */}
          {error && (
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          )}

          {/* Info */}
          <Typography variant="caption" color="text.secondary">
            Associer cet événement à une note vous permettra de retrouver
            facilement vos notes liées à vos rendez-vous.
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Annuler
        </Button>
        {currentLink && (
          <Button
            onClick={handleUnlink}
            disabled={saving}
            color="warning"
            startIcon={<LinkOff />}
          >
            {saving ? "Suppression..." : "Délier"}
          </Button>
        )}
        <Button
          onClick={handleLink}
          disabled={!selectedNote || saving}
          variant="contained"
          color="secondary"
          startIcon={<LinkIcon />}
        >
          {saving ? "Enregistrement..." : "Associer"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LinkEventToNoteDialog;
