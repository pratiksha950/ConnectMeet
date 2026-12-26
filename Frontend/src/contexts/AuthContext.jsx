import axios from "axios";
import httpStatus from "http-status";
import { createContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import server from "../environment";


// axios instance
const client = axios.create({
  baseURL: `${server}/api/v1/users`,
});

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  (typeof error === "string" ? error : fallback);

// ✅ Context (DEFAULT EXPORT STYLE = safest)
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [userData, setUserData] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("token"))
  );
  const navigate = useNavigate();

  // REGISTER
  const handleRegister = async (name, username, password) => {
    try {
      const res = await client.post("/register", {
        name,
        username,
        password,
      });

      if (res.status === httpStatus.CREATED) {
        return res.data.message;
      }
      throw new Error("Registration failed");
    } catch (err) {
      throw new Error(getErrorMessage(err, "Registration failed"), { cause: err });
    }
  };

  // LOGIN
  const handleLogin = async (username, password) => {
    try {
      const res = await client.post("/login", {
        username,
        password,
      });

      if (res.status === httpStatus.OK) {
        localStorage.setItem("token", res.data.token);
        setUserData(res.data.user);
        setIsAuthenticated(true);

        navigate("/home");
        return;
      }
      throw new Error("Login failed");
    } catch (err) {
      throw new Error(getErrorMessage(err, "Login failed"), { cause: err });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUserData(null);
    setIsAuthenticated(false);
    navigate("/");
  };

  // GET HISTORY
  const getHistoryOfUser = async () => {
    try {
      const res = await client.get("/get_all_activity", {
        params: {
          token: localStorage.getItem("token"),
        },
      });

      return res.data;
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to fetch history"), { cause: err });
    }
  };

  // ADD HISTORY
  const addToUserHistory = async (meetingCode) => {
    try {
      const res = await client.post("/add_to_activity", {
        token: localStorage.getItem("token"),
        meeting_code: meetingCode,
      });

      return res.data;
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to add history"), { cause: err });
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
};
