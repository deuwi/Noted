import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Box,
  Typography,
  CircularProgress,
  TextField,
  InputAdornment,
  Chip,
} from "@mui/material";
import {
  Image,
  InsertDriveFile,
  PictureAsPdf,
  Description,
  Search,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import UploadService, { UploadedFile } from "../../services/UploadService";

interface FilePickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelectFile: (file: UploadedFile) => void;
}

const FilePickerModal: React.FC<FilePickerModalProps> = ({
  open,
  onClose,
  onSelectFile,
}) => {
  const theme = useTheme();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "images" | "documents">(
    "all"
  );

  useEffect(() => {
    if (open) {
      loadFiles();
    }
  }, [open]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const userFiles = await UploadService.getAllUserFiles();
      setFiles(userFiles);
    } catch (error) {
      console.error("Erreur lors du chargement des fichiers:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (UploadService.isImage(mimeType)) {
      return <Image sx={{ color: theme.palette.primary.main }} />;
    }
    if (mimeType.includes("pdf")) {
      return <PictureAsPdf sx={{ color: theme.palette.error.main }} />;
    }
    if (mimeType.includes("word") || mimeType.includes("document")) {
      return <Description sx={{ color: theme.palette.info.main }} />;
    }
    return <InsertDriveFile sx={{ color: theme.palette.primary.main }} />;
  };

  const handleFileSelect = (file: UploadedFile) => {
    onSelectFile(file);
    onClose();
  };

  const filteredFiles = files.filter((file) => {
    // Filtre par type
    if (filterType === "images" && !UploadService.isImage(file.mimeType)) {
      return false;
    }
    if (filterType === "documents" && UploadService.isImage(file.mimeType)) {
      return false;
    }

    // Filtre par recherche
    if (searchQuery) {
      return file.originalName
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    }

    return true;
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" component="div">
          Insérer un fichier
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        {/* Barre de recherche */}
        <TextField
          fullWidth
          size="small"
          placeholder="Rechercher un fichier..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ marginBottom: theme.spacing(2) }}
        />

        {/* Filtres */}
        <Box sx={{ display: "flex", gap: 1, marginBottom: theme.spacing(2) }}>
          <Chip
            label="Tous"
            onClick={() => setFilterType("all")}
            color={filterType === "all" ? "primary" : "default"}
            variant={filterType === "all" ? "filled" : "outlined"}
          />
          <Chip
            label="Images"
            onClick={() => setFilterType("images")}
            color={filterType === "images" ? "primary" : "default"}
            variant={filterType === "images" ? "filled" : "outlined"}
          />
          <Chip
            label="Documents"
            onClick={() => setFilterType("documents")}
            color={filterType === "documents" ? "primary" : "default"}
            variant={filterType === "documents" ? "filled" : "outlined"}
          />
        </Box>

        {/* Liste des fichiers */}
        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              padding: theme.spacing(4),
            }}
          >
            <CircularProgress />
          </Box>
        ) : filteredFiles.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: theme.spacing(4),
              color: theme.palette.text.secondary,
            }}
          >
            <Typography>Aucun fichier trouvé</Typography>
          </Box>
        ) : (
          <List sx={{ maxHeight: 400, overflow: "auto" }}>
            {filteredFiles.map((file) => (
              <ListItem key={file.fileId} disablePadding>
                <ListItemButton
                  onClick={() => handleFileSelect(file)}
                  sx={{
                    borderRadius: 1,
                    marginBottom: 0.5,
                    "&:hover": {
                      backgroundColor: theme.palette.action.hover,
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      width: "100%",
                    }}
                  >
                    {getFileIcon(file.mimeType)}
                    <ListItemText
                      primary={file.originalName}
                      secondary={`${UploadService.formatFileSize(
                        file.fileSize
                      )} • ${new Date(file.createdAt).toLocaleDateString(
                        "fr-FR"
                      )}`}
                      primaryTypographyProps={{
                        sx: {
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        },
                      }}
                    />
                  </Box>
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
      </DialogActions>
    </Dialog>
  );
};

export default FilePickerModal;
