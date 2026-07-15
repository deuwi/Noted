import React, { useState } from "react";
import {
  Box,
  IconButton,
  Divider,
  Tooltip,
  useTheme,
  Typography,
} from "@mui/material";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import CodeIcon from "@mui/icons-material/Code";
import DataObjectIcon from "@mui/icons-material/DataObject";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import LinkIcon from "@mui/icons-material/Link";
import ImageIcon from "@mui/icons-material/Image";
import TableChartIcon from "@mui/icons-material/TableChart";
import KeyboardReturnIcon from "@mui/icons-material/KeyboardReturn";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import FilePickerModal from "./FilePickerModal";
import UploadService, { UploadedFile } from "../../services/UploadService";

interface MarkdownToolbarProps {
  onInsert: (syntax: string) => void;
}

const MarkdownToolbar: React.FC<MarkdownToolbarProps> = ({ onInsert }) => {
  const theme = useTheme();
  const [filePickerOpen, setFilePickerOpen] = useState(false);

  const handleFileSelect = (file: UploadedFile) => {
    const markdown = UploadService.generateMarkdownLink(file);
    onInsert(markdown);
  };

  const tools = [
    {
      icon: (
        <Typography sx={{ fontWeight: 700, fontSize: "16px" }}>H1</Typography>
      ),
      tooltip: "Titre H1 (# Titre)",
      syntax: "# ",
      label: "H1",
    },
    {
      icon: (
        <Typography sx={{ fontWeight: 600, fontSize: "14px" }}>H2</Typography>
      ),
      tooltip: "Titre H2 (## Titre)",
      syntax: "## ",
      label: "H2",
    },
    {
      icon: (
        <Typography sx={{ fontWeight: 500, fontSize: "12px" }}>H3</Typography>
      ),
      tooltip: "Titre H3 (### Titre)",
      syntax: "### ",
      label: "H3",
    },
    { divider: true },
    {
      icon: <FormatBoldIcon />,
      tooltip: "Gras (Ctrl+B)",
      syntax: "**texte gras**",
      label: "Bold",
    },
    {
      icon: <FormatItalicIcon />,
      tooltip: "Italique (Ctrl+I)",
      syntax: "*texte italique*",
      label: "Italic",
    },
    {
      icon: <KeyboardReturnIcon />,
      tooltip: "Retour à la ligne (double espace + Entrée)",
      syntax: "  \n",
      label: "Line Break",
    },
    { divider: true },
    {
      icon: <CodeIcon />,
      tooltip: "Code inline (`code`)",
      syntax: "`code`",
      label: "Code",
    },
    {
      icon: <DataObjectIcon />,
      tooltip: "Bloc de code (```)",
      syntax: "```\ncode\n```",
      label: "Code Block",
    },
    { divider: true },
    {
      icon: <FormatQuoteIcon />,
      tooltip: "Citation (> citation)",
      syntax: "> ",
      label: "Quote",
    },
    {
      icon: <LinkIcon />,
      tooltip: "Lien [texte](url)",
      syntax: "[texte](url)",
      label: "Link",
    },
    {
      icon: <ImageIcon />,
      tooltip: "Image ![alt](url)",
      syntax: "![alt](url)",
      label: "Image",
    },
    {
      icon: <AttachFileIcon />,
      tooltip: "Insérer un fichier uploadé",
      action: "openFilePicker",
      label: "File Picker",
    },
    { divider: true },
    {
      icon: <TableChartIcon />,
      tooltip: "Tableau",
      syntax: "| Col1 | Col2 |\n|------|------|\n| Val1 | Val2 |",
      label: "Table",
    },
    {
      icon: <CheckBoxOutlineBlankIcon />,
      tooltip: "Case à cocher (- [ ] tâche)",
      syntax: "- [ ] ",
      label: "Checkbox",
    },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        padding: "4px 8px",
        borderBottom: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        flexWrap: "wrap",
        minHeight: "36px",
        borderRadius: `${theme.custom?.borderRadius.small}px`,
      }}
    >
      {tools.map((tool, index) => {
        if (tool.divider) {
          return (
            <Divider
              key={`divider-${index}`}
              orientation="vertical"
              flexItem
              sx={{ mx: 0.5 }}
            />
          );
        }

        return (
          <Tooltip key={index} title={tool.tooltip} arrow>
            <IconButton
              size="small"
              onClick={() => {
                if (tool.action === "openFilePicker") {
                  setFilePickerOpen(true);
                } else if (tool.syntax) {
                  onInsert(tool.syntax);
                }
              }}
              sx={{
                color: theme.palette.text.secondary,
                "&:hover": {
                  color: theme.palette.primary.main,
                  backgroundColor: theme.palette.action.hover,
                },
                padding: "4px",
                "& svg": {
                  fontSize: "18px",
                },
              }}
            >
              {tool.icon}
            </IconButton>
          </Tooltip>
        );
      })}

      {/* Modal de sélection de fichiers */}
      <FilePickerModal
        open={filePickerOpen}
        onClose={() => setFilePickerOpen(false)}
        onSelectFile={handleFileSelect}
      />
    </Box>
  );
};

export default MarkdownToolbar;
