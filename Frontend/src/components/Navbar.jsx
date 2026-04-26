import React, { useContext } from "react";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <AppBar position="static" sx={{ background: "#1976d2" }}>
      <Toolbar>

        {/* Logo / App Name */}
        <Typography
          variant="h6"
          sx={{ flexGrow: 1, cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          Nexus Meet
        </Typography>

        {/* Navigation Links */}
        {user && (
          <Box>
            <Button color="inherit" onClick={() => navigate("/home")}>
              Home
            </Button>

            <Button color="inherit" onClick={() => navigate("/history")}>
              History
            </Button>
          </Box>
        )}

        {/* Auth Buttons */}
        <Box>
          {!user ? (
            <Button color="inherit" onClick={() => navigate("/auth")}>
              Login
            </Button>
          ) : (
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          )}
        </Box>

      </Toolbar>
    </AppBar>
  );
}

export default Navbar;