import React, { useState } from "react";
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

function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background: "#fff",
        color: "#000",
        margin: "20px",
        borderRadius: "20px",
        border: "2px solid #6C63FF", // purple border
        boxShadow: "0 8px 20px rgba(108, 99, 255, 0.15)",
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        
        {/* Logo */}
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: "12px",
              background: "linear-gradient(135deg, #6C63FF, #7F53AC)"
            }}
          />
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            Nexus
          </Typography>
        </Box>

        {/* Desktop Menu */}
        <Box
          sx={{
            display: { xs: "none", md: "flex" },
            alignItems: "center",
            gap: 3
          }}
        >
          <Typography
            sx={{ cursor: "pointer" }}
            onClick={() => navigate("/video-meet")}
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
        </Box>

        {/* Mobile Hamburger */}
        <IconButton
          sx={{ display: { xs: "block", md: "none" } }}
          onClick={() => setOpen(true)}
        >
          <MenuIcon />
        </IconButton>

        {/* Drawer (Mobile Menu) */}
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
            <Typography
              sx={{ cursor: "pointer" }}
              onClick={() => { navigate("/video-meet"); setOpen(false); }}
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
          </Box>
        </Drawer>

      </Toolbar>
    </AppBar>
  );
}

export default Navbar;