import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Event as EventIcon } from "@mui/icons-material";
import GoogleCalendarService, { CalendarEvent } from "../../../services/GoogleCalendarService";

interface CreateEventDialogProps {
  open: boolean;
  onClose: () => void;
  onEventCreated: (event: CalendarEvent) => void;
}

const CreateEventDialog: React.FC<CreateEventDialogProps> = ({
  open,
  onClose,
  onEventCreated,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialiser avec la date/heure actuelle par défaut
  React.useEffect(() => {
    if (open) {
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const timeStr = now.toTimeString().slice(0, 5);
      
      setStartDate(dateStr);
      setStartTime(timeStr);
      
      // End time = start time + 1 heure
      const endTime = new Date(now.getTime() + 60 * 60 * 1000);
      setEndDate(endTime.toISOString().split("T")[0]);
      setEndTime(endTime.toTimeString().slice(0, 5));
    }
  }, [open]);

  const handleSubmit = async () => {
    // Validation
    if (!title.trim()) {
      setError("Le titre est obligatoire");
      return;
    }

    if (!startDate || !startTime) {
      setError("La date et l'heure de début sont obligatoires");
      return;
    }

    if (!endDate || !endTime) {
      setError("La date et l'heure de fin sont obligatoires");
      return;
    }

    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(`${endDate}T${endTime}`);

    if (endDateTime <= startDateTime) {
      setError("La date de fin doit être après la date de début");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const newEvent = await GoogleCalendarService.createEvent({
        summary: title,
        description: description || undefined,
        location: location || undefined,
        start: { dateTime: startDateTime.toISOString() },
        end: { dateTime: endDateTime.toISOString() },
      });

      console.log("✅ Event created:", newEvent);
      onEventCreated(newEvent);
      handleClose();
    } catch (err: any) {
      console.error("❌ Error creating event:", err);
      setError(
        err.response?.data?.error?.message ||
          "Erreur lors de la création de l'événement. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle("");
    setDescription("");
    setLocation("");
    setStartDate("");
    setStartTime("");
    setEndDate("");
    setEndTime("");
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <EventIcon color="secondary" />
          Créer un événement
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <TextField
            label="Titre"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
            autoFocus
            disabled={loading}
          />

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
            disabled={loading}
          />

          <TextField
            label="Lieu"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            fullWidth
            disabled={loading}
          />

          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label="Date de début"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              fullWidth
              required
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Heure de début"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              fullWidth
              required
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label="Date de fin"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              fullWidth
              required
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Heure de fin"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              fullWidth
              required
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Annuler
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="secondary"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : <EventIcon />}
        >
          {loading ? "Création..." : "Créer"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateEventDialog;
