import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { UploadedFile } from "../../services/UploadService";

type FileHeaderProps = {
  selectedFile: UploadedFile | null;
};

export default function FileHeader({ selectedFile }: FileHeaderProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        padding: `${theme.spacing(2)} ${theme.custom?.margin.xl || 16}px`,
        borderBottom: `1px solid ${theme.palette.divider}`,
        boxShadow: `0 1px 3px ${
          theme.palette.mode === "dark"
            ? "rgba(0,0,0,0.3)"
            : "rgba(0,0,0,0.1)"
        }`,
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 600 }}>
        {selectedFile ? selectedFile.originalName : "Gestionnaire de fichiers"}
      </Typography>
      {selectedFile && (
        <Typography
          variant="caption"
          sx={{ color: theme.palette.text.secondary }}
        >
          {selectedFile.mimeType}
        </Typography>
      )}
    </Box>
  );
}
