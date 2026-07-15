import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Switch,
  FormControlLabel,
  Divider,
  Box,
  Button,
} from "@mui/material";
import UserAuthServices from "../../services/FirebaseAuth";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { toggleTheme } from "../../store/slice";

const Parametre: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();
  const themeMode = useSelector((state: RootState) => state.themeReducer.mode);
  const [notifications, setNotifications] = React.useState(true);

  const handleSignOut = async () => {
    try {
      await UserAuthServices.signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <Box sx={{ padding: 2, maxWidth: 600, margin: "0 auto" }}>
      <Card>
        <CardHeader title="Settings" titleTypographyProps={{ variant: "h5" }} />
        <CardContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Typography variant="h6" gutterBottom>
              Appearance
            </Typography>

            <FormControlLabel
              control={
                <Switch
                  checked={themeMode === "dark"}
                  onChange={() => dispatch(toggleTheme())}
                  color="secondary"
                />
              }
              label="Dark Mode"
            />

            <Divider />

            <Typography variant="h6" gutterBottom>
              Notifications
            </Typography>

            <FormControlLabel
              control={
                <Switch
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  color="secondary"
                />
              }
              label="Enable Notifications"
            />

            <Divider />

            <Typography variant="h6" gutterBottom>
              Account
            </Typography>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Button variant="outlined" color="error" onClick={handleSignOut}>
                Sign Out
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Parametre;
