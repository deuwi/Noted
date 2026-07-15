import EditNoteIcon from "@mui/icons-material/EditNote";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import FolderIcon from "@mui/icons-material/Folder";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { Button, Box, Avatar, useTheme, Theme } from "@mui/material";
import { Dispatch, SetStateAction } from "react";
import { EContentVisible } from "../../pages/home/Home";
import UserAuthServices from "../../services/FirebaseAuth";
import { DefaultButton } from "../button/Buttons";

type NavProps = {
  className?: string;
  action: Dispatch<SetStateAction<string>>;
  style?: React.CSSProperties;
};

const Nav = ({ className, action, style }: NavProps) => {
  const user = UserAuthServices.getCurrentUser();
  const theme = useTheme();
  return (
    <Box
      component="nav"
      className={className}
      style={style}
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: theme.spacing(1),
        gap: 1,
        py: 1,
        backgroundColor: theme.palette.background.paper,
      }}
    >
      {/* User Profile Button */}
      <DefaultButton
        theme={theme}
        onClick={() => action(EContentVisible.user)}
        ariaLabel="Profil utilisateur"
        icon={
          user?.photoURL ? (
            <Avatar
              src={user.photoURL}
              alt={user.displayName || "User"}
              sx={{ width: 25, height: 25 }}
            />
          ) : (
            <PersonOutlineIcon />
          )
        }
      />

      {/* Editor Button */}
      <DefaultButton
        theme={theme}
        onClick={() => action(EContentVisible.editor)}
        ariaLabel="Éditeur"
        icon={<EditNoteIcon />}
      />

      {/* Calendar Button */}
      <DefaultButton
        theme={theme}
        onClick={() => action(EContentVisible.calendar)}
        ariaLabel="Calendrier"
        icon={<CalendarTodayIcon />}
      />

      {/* Files Button */}
      <DefaultButton
        theme={theme}
        onClick={() => action(EContentVisible.files)}
        ariaLabel="Fichiers"
        icon={<FolderIcon />}
      />
    </Box>
  );
};

export default Nav;
