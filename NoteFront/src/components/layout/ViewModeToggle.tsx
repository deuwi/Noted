import React from "react";
import { ToggleButtonGroup, ToggleButton, Box, Tooltip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";

export type ViewMode = "edit" | "preview" | "split";

interface ViewModeToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

function ViewModeToggle({ mode, onChange }: ViewModeToggleProps) {
  const handleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newMode: ViewMode | null
  ) => {
    if (newMode !== null) {
      onChange(newMode);
    }
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center" }}>
      <ToggleButtonGroup
        value={mode}
        exclusive
        onChange={handleChange}
        size="small"
        aria-label="view mode"
      >
        <ToggleButton value="edit" aria-label="edit mode">
          <Tooltip title="Mode édition">
            <EditIcon fontSize="small" />
          </Tooltip>
        </ToggleButton>
        <ToggleButton value="preview" aria-label="preview mode">
          <Tooltip title="Mode aperçu">
            <VisibilityIcon fontSize="small" />
          </Tooltip>
        </ToggleButton>
        <ToggleButton value="split" aria-label="split mode">
          <Tooltip title="Mode divisé">
            <ViewColumnIcon fontSize="small" />
          </Tooltip>
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
}

export default ViewModeToggle;
