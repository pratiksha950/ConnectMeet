import React, { useState, useContext } from "react";
import {
 
  Button,
  CssBaseline,
  TextField,
  Paper,
  Box,
  Grid,
  Snackbar,
  Typography
} from "@mui/material";

// import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { createTheme, ThemeProvider } from "@mui/material/styles";

import {AuthContext} from "../contexts/AuthContext";
import logo3 from "../assets/logo3.png";

const defaultTheme = createTheme();

export function Authentication() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState(0);
  const [open, setOpen] = useState(false);

  const authContext = useContext(AuthContext);

  // ✅ SAFE DESTRUCTURING (IMPORTANT FIX)
  const handleRegister = authContext?.handleRegister;
  const handleLogin = authContext?.handleLogin;

  const handleAuth = async () => {
    try {
      setError("");

      if (!handleLogin || !handleRegister) {
        throw new Error("AuthContext not available");
      }

      if (formState === 0) {
        if (!username.trim() || !password) {
          throw new Error("Please enter your username and password.");
        }
        await handleLogin(username, password);
      } else {
        if (!name.trim() || !username.trim() || !password) {
          throw new Error("Please enter your name, username, and password.");
        }
        const result = await handleRegister(name, username, password);

        setUsername("");
        setPassword("");
        setName("");
        setMessage(result);
        setOpen(true);
        setFormState(0);
      }
    } catch (err) {
      setError(err?.message || "Something went wrong");
    }
  };

  return (
    <ThemeProvider theme={defaultTheme}>
      <Grid
        container
        component="main"
        sx={{
          minHeight: "100vh",
          backgroundColor: "#f3f4f6",
          justifyContent: "center",
          alignItems: "center",
          p: 2
        }}
      >
        <CssBaseline />

        <Grid
          container
          component={Paper}
          elevation={6}
          sx={{
            maxWidth: 900,
            borderRadius: 3,
            overflow: "hidden",
            minHeight: 500
          }}
        >
          {/* LEFT IMAGE */}
          <Grid xs={12} md={6}>
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                p: 2
              }}
            >
              <img
                src={logo3}
                alt="login"
                style={{
                  width: "90%",
                  maxWidth: "400px",
                  objectFit: "contain"
                }}
              />
            </Box>
          </Grid>

          {/* FORM */}
          <Grid xs={12} md={6}>
            <Box
              sx={{
                p: { xs: 3, sm: 5 },
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                height: "100%"
              }}
            >
              {/* HEADER */}
              <Box sx={{ textAlign: "center", mb: 2 }}>
  {/* <Avatar sx={{ m: "auto", bgcolor: "#7c3aed" }}>
    <LockOutlinedIcon />
  </Avatar>
    */}

                <Typography variant="h5" sx={{ mt: 1, fontWeight: 600 }}>
                  {formState === 0 ? "Login" : "Register"}
                </Typography>
              </Box>

              {/* SWITCH */}
              <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mb: 2 }}>
                <Button
                  variant={formState === 0 ? "contained" : "outlined"}
                  onClick={() => setFormState(0)}
                >
                  Sign In
                </Button>

                <Button
                  variant={formState === 1 ? "contained" : "outlined"}
                  onClick={() => setFormState(1)}
                >
                  Sign Up
                </Button>
              </Box>

              {/* INPUTS */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {formState === 1 && (
                  <TextField
                    label="Full Name"
                    fullWidth
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                )}

                <TextField
                  label="Username"
                  fullWidth
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />

                <TextField
                  label="Password"
                  type="password"
                  fullWidth
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                {error && (
                  <Typography color="error" variant="body2">
                    {error}
                  </Typography>
                )}

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleAuth}
                  sx={{ mt: 1, py: 1.2 }}
                >
                  {formState === 0 ? "Login" : "Register"}
                </Button>

                <Typography align="center" variant="body2">
                  {formState === 0
                    ? "Don't have an account?"
                    : "Already have an account?"}

                  <span
                    onClick={() => setFormState(formState === 0 ? 1 : 0)}
                    style={{
                      color: "#7c3aed",
                      cursor: "pointer",
                      marginLeft: 5,
                      fontWeight: 600
                    }}
                  >
                    {formState === 0 ? "Sign Up" : "Sign In"}
                  </span>
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* SNACKBAR */}
        <Snackbar
          open={open}
          autoHideDuration={4000}
          message={message}
          onClose={() => setOpen(false)}
        />
      </Grid>
    </ThemeProvider>
  );
}

