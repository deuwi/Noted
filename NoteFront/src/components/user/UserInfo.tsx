import React, { useEffect, useState } from "react";
import { Box, Typography, Avatar, Card, CardContent } from "@mui/material";
import UserAuthServices from "../../services/FirebaseAuth";
import { User } from "firebase/auth";

const UserInfo: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = UserAuthServices.onAuthStateChanged((user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, []);

  if (!user) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body1">
            Please sign in to view user information.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Avatar
            src={user.photoURL || undefined}
            alt={user.displayName || "User"}
            sx={{ width: 64, height: 64 }}
          >
            {user.displayName?.[0] || user.email?.[0] || "U"}
          </Avatar>
          <Box>
            <Typography variant="h6">{user.displayName || "User"}</Typography>
            <Typography variant="body2" color="textSecondary">
              {user.email}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default UserInfo;
