import React, { useContext, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { isAuthenticated, userData, handleLogout } = useContext(AuthContext);

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background: "#fff",
        color: "#000",
        margin: "20px",
        borderRadius: "20px",
        border: "2px solid #6C63FF",
        boxShadow: "0 8px 20px rgba(108, 99, 255, 0.15)",
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        
      
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            ConnectMeet
          </Typography>
        </Box>

      
        <Box
          sx={{
            display: { xs: "none", md: "flex" },
            alignItems: "center",
            gap: 3
          }}
        >
          {isAuthenticated ? (
            <>
              <Typography>{userData?.name || userData?.username || "Account"}</Typography>
              <Button
                variant="contained"
                onClick={handleLogout}
                sx={{
                  borderRadius: "20px",
                  textTransform: "none",
                  background: "linear-gradient(135deg, #6C63FF, #7F53AC)"
                }}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Typography
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/home")}
              >
                Join as Guest
              </Typography>

              <Typography
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/auth")}
              >
                Register
              </Typography>

              <Button
                variant="contained"
                onClick={() => navigate("/auth")}
                sx={{
                  borderRadius: "20px",
                  textTransform: "none",
                  background: "linear-gradient(135deg, #6C63FF, #7F53AC)"
                }}
              >
                Login
              </Button>
            </>
          )}
        </Box>

        
        <IconButton
          sx={{ display: { xs: "block", md: "none" } }}
          onClick={() => setOpen(true)}
        >
          <MenuIcon />
        </IconButton>

       
        <Drawer
          anchor="right"
          open={open}
          onClose={() => setOpen(false)}
        >
          <Box
            sx={{
              width: 250,
              padding: 3,
              display: "flex",
              flexDirection: "column",
              gap: 2
            }}
          >
            {isAuthenticated ? (
              <>
                <Typography>{userData?.name || userData?.username || "Account"}</Typography>
                <Button
                  variant="contained"
                  onClick={() => { setOpen(false); handleLogout(); }}
                  sx={{
                    borderRadius: "20px",
                    textTransform: "none",
                    background: "linear-gradient(135deg, #6C63FF, #7F53AC)"
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Typography
                  sx={{ cursor: "pointer" }}
                  onClick={() => { navigate("/home"); setOpen(false); }}
                >
                  Join as Guest
                </Typography>

                <Typography
                  sx={{ cursor: "pointer" }}
                  onClick={() => { navigate("/auth"); setOpen(false); }}
                >
                  Register
                </Typography>

                <Button
                  variant="contained"
                  onClick={() => { navigate("/auth"); setOpen(false); }}
                  sx={{
                    borderRadius: "20px",
                    textTransform: "none",
                    background: "linear-gradient(135deg, #6C63FF, #7F53AC)"
                  }}
                >
                  Login
                </Button>
              </>
            )}
          </Box>
        </Drawer>

      </Toolbar>
    </AppBar>
  );
}

export default Navbar;