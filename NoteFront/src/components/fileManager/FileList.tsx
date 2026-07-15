import {
  Box,
  Typography,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  IconButton,
  CircularProgress,
} from "@mui/material";
import {
  CloudUpload,
  Delete,
  Download,
  InsertDriveFile,
  Image,
  PictureAsPdf,
  Description,
  AddCircleOutline,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import UploadService, { UploadedFile } from "../../services/UploadService";

type FileListProps = {
  files: UploadedFile[];
  selectedFile: UploadedFile | null;
  uploading: boolean;
  uploadProgress: number;
  dragActive: boolean;
  onFileSelect: (file: UploadedFile) => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDelete: (fileId: string, fileName: string) => void;
  onDownload: (fileId: string, fileName: string) => void;
  onInsertInEditor: (file: UploadedFile) => void;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
};

export default function FileList({
  files,
  selectedFile,
  uploading,
  uploadProgress,
  dragActive,
  onFileSelect,
  onFileUpload,
  onDelete,
  onDownload,
  onInsertInEditor,
  onDrag,
  onDrop,
}: FileListProps) {
  const theme = useTheme();

  const getFileIcon = (mimeType: string) => {
    if (UploadService.isImage(mimeType))
      return (
        <Image
          sx={{
            marginRight: theme.spacing(2),
            color: theme.palette.primary.main,
          }}
        />
      );
    if (mimeType.includes("pdf"))
      return (
        <PictureAsPdf
          sx={{
            marginRight: theme.spacing(2),
            color: theme.palette.error.main,
          }}
        />
      );
    if (mimeType.includes("word") || mimeType.includes("document"))
      return (
        <Description
          sx={{ marginRight: theme.spacing(2), color: theme.palette.info.main }}
        />
      );
    return (
      <InsertDriveFile
        sx={{
          marginRight: theme.spacing(2),
          color: theme.palette.primary.main,
        }}
      />
    );
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Paper
        sx={{
          padding: theme.spacing(3),
          marginBottom: theme.spacing(2),
          backgroundColor: theme.palette.background.paper,
          border: dragActive
            ? `2px dashed ${theme.palette.primary.main}`
            : `2px dashed ${theme.palette.divider}`,
          textAlign: "center",
          transition: "all 0.3s ease",
        }}
        onDragEnter={onDrag}
        onDragLeave={onDrag}
        onDragOver={onDrag}
        onDrop={onDrop}
      >
        <input
          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv,.zip,.rar,.7z"
          style={{ display: "none" }}
          id="file-upload"
          type="file"
          onChange={onFileUpload}
          disabled={uploading}
        />
        <label htmlFor="file-upload">
          <Button
            variant="contained"
            component="span"
            startIcon={
              uploading ? <CircularProgress size={20} /> : <CloudUpload />
            }
            disabled={uploading}
            sx={{
              backgroundColor: theme.palette.primary.main,
              "&:hover": {
                backgroundColor: theme.palette.primary.dark,
              },
            }}
          >
            {uploading
              ? `Téléversement... ${uploadProgress}%`
              : "Téléverser des fichiers"}
          </Button>
        </label>
        <Typography
          variant="body2"
          sx={{
            marginTop: theme.spacing(1),
            color: theme.palette.text.secondary,
          }}
        >
          {dragActive
            ? "Déposez le fichier ici"
            : "Cliquez pour sélectionner ou glissez-déposez un fichier"}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            marginTop: theme.spacing(0.5),
            color: theme.palette.text.disabled,
          }}
        >
          Images, PDF, Documents, Archives (Max: 10MB)
        </Typography>
      </Paper>

      <Paper
        sx={{
          flex: 1,
          overflow: "auto",
          backgroundColor: theme.palette.background.paper,
        }}
      >
        {files.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: theme.palette.text.secondary,
            }}
          >
            <Typography>Aucun fichier téléversé</Typography>
          </Box>
        ) : (
          <List>
            {files.map((file) => (
              <ListItem
                key={file.fileId}
                selected={selectedFile?.fileId === file.fileId}
                onClick={() => onFileSelect(file)}
                sx={{
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  cursor: "pointer",
                  "&:hover": {
                    backgroundColor: theme.palette.action.hover,
                  },
                  "&.Mui-selected": {
                    backgroundColor: theme.palette.action.selected,
                    "&:hover": {
                      backgroundColor: theme.palette.action.selected,
                    },
                  },
                }}
                secondaryAction={
                  <Box>
                    <IconButton
                      edge="end"
                      aria-label="insert"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInsertInEditor(file);
                      }}
                      sx={{ marginRight: theme.spacing(1) }}
                      title="Insérer dans l'éditeur"
                    >
                      <AddCircleOutline />
                    </IconButton>
                    <IconButton
                      edge="end"
                      aria-label="download"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownload(file.fileId, file.originalName);
                      }}
                      sx={{ marginRight: theme.spacing(1) }}
                    >
                      <Download />
                    </IconButton>
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(file.fileId, file.originalName);
                      }}
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                }
              >
                {getFileIcon(file.mimeType)}
                <ListItemText
                  primary={file.originalName}
                  secondary={`${UploadService.formatFileSize(
                    file.fileSize
                  )} • ${new Date(file.createdAt).toLocaleString("fr-FR", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`}
                />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
}
