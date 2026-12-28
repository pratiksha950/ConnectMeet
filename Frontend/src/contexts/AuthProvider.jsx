import axios from "axios";
import httpStatus from "http-status";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./authContext.js";
import server from "../environment";

const client = axios.create({
  baseURL: `${server}/api/v1/users`,
});

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  (typeof error === "string" ? error : fallback);

export function AuthProvider({ children }) {
  const [userData, setUserData] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );
  const navigate = useNavigate();

  const handleRegister = async (name, username, password) => {
    try {
      const response = await client.post("/register", {
        name,
        username,
        password,
      });

      if (response.status === httpStatus.CREATED) {
        return response.data.message;
      }
      throw new Error("Registration failed");
    } catch (error) {
      throw new Error(getErrorMessage(error, "Registration failed"), { cause: error });
    }
  };

  const handleLogin = async (username, password) => {
    try {
      const response = await client.post("/login", {
        username,
        password,
      });

      if (response.status === httpStatus.OK) {
        localStorage.setItem("token", response.data.token);
        setUserData(response.data.user);
        setIsAuthenticated(true);
        navigate("/home");
        return;
      }
      throw new Error("Login failed");
    } catch (error) {
      throw new Error(getErrorMessage(error, "Login failed"), { cause: error });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUserData(null);
    setIsAuthenticated(false);
    navigate("/");
  };

  const getHistoryOfUser = async () => {
    try {
      const response = await client.get("/get_all_activity", {
        params: {
          token: localStorage.getItem("token"),
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Failed to fetch history"), { cause: error });
    }
  };

  const addToUserHistory = async (meetingCode) => {
    try {
      const response = await client.post("/add_to_activity", {
        token: localStorage.getItem("token"),
        meeting_code: meetingCode,
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Failed to add history"), { cause: error });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userData,
        setUserData,
        isAuthenticated,
        handleRegister,
        handleLogin,
        handleLogout,
        getHistoryOfUser,
        addToUserHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
