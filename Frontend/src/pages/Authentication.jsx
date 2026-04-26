import React, { useState, useContext } from "react";
import {
  Avatar,
  Button,
  CssBaseline,
  TextField,
  Paper,
  Box,
  Grid,
  Snackbar,
  Typography
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { AuthContext } from "../contexts/AuthContext";
import logo3 from "../assets/logo3.png";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const defaultTheme = createTheme();

function Authentication() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState(0);
  const [open, setOpen] = useState(false);

  const { handleRegister, handleLogin } = useContext(AuthContext);

  const handleAuth = async () => {
    try {
      if (formState === 0) {
        await handleLogin(username, password);
      } else {
        const result = await handleRegister(name, username, password);

        setUsername("");
        setPassword("");
        setName("");
        setMessage(result);
        setOpen(true);
        setError("");
        setFormState(0);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      
      <div className="page">
 <Navbar />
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
          
            <Grid item xs={12} md={6}>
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

            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  p: { xs: 3, sm: 5 },
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  height: "100%"
                }}
              >
                {/* Header */}
                <Box sx={{ textAlign: "center", mb: 2 }}>
                  <Avatar sx={{ m: "auto", bgcolor: "secondary.main" }}>
                    <LockOutlinedIcon />
                  </Avatar>

                  <Typography variant="h5" sx={{ mt: 1, fontWeight: 600 }}>
                    {formState === 0 ? "Login" : "Register"}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 2,
                    mb: 2
                  }}
                >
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
                      onClick={() =>
                        setFormState(formState === 0 ? 1 : 0)
                      }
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

          {/* Snackbar */}
          <Snackbar
            open={open}
            autoHideDuration={4000}
            message={message}
            onClose={() => setOpen(false)}
          />
        </Grid>
        
      </ThemeProvider>
        <Footer />
        </div>
    </>
  );
}

export default Authentication;