import { Box, CircularProgress, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import { UploadedFile } from "../../services/UploadService";
import axiosInstance from "../../configuration/axiosConf";

interface FileViewerProps {
  file: UploadedFile | null;
}

export default function FileViewer({ file }: FileViewerProps) {
  const theme = useTheme();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setBlobUrl(null);
      return;
    }

    const loadFile = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axiosInstance.get(
          `/api/upload/view/${file.fileId}`,
          {
            responseType: "blob",
          }
        );

        // Créer un blob URL avec le bon type MIME
        const blob = new Blob([response.data], { type: file.mimeType });
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
      } catch (err) {
        console.error("Erreur lors du chargement du fichier:", err);
        setError("Impossible de charger le fichier");
      } finally {
        setLoading(false);
      }
    };

    loadFile();

    // Cleanup
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [file?.fileId]);

  if (!file) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.secondary,
        }}
      >
        <Typography>Sélectionnez un fichier pour le visualiser</Typography>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.error.main,
        }}
      >
        <Typography>{error}</Typography>
      </Box>
    );
  }

  // Rendu selon le type de fichier
  const isImage = file.mimeType.startsWith("image/");
  const isPdf = file.mimeType.includes("pdf");

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.palette.background.paper,
        overflow: "auto",
        padding: theme.spacing(2),
      }}
    >
      {isImage && blobUrl && (
        <img
          src={blobUrl}
          alt={file.originalName}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
          }}
        />
      )}

      {isPdf && blobUrl && (
        <iframe
          src={blobUrl}
          title={file.originalName}
          style={{
            width: "100%",
            height: "100%",
            border: "none",
          }}
        />
      )}

      {!isImage && !isPdf && (
        <Box sx={{ textAlign: "center", color: theme.palette.text.secondary }}>
          <Typography variant="body1" sx={{ marginBottom: theme.spacing(2) }}>
            Aperçu non disponible pour ce type de fichier
          </Typography>
          <Typography variant="body2">Type: {file.mimeType}</Typography>
        </Box>
      )}
    </Box>
  );
}
