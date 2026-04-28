import axios from "axios";
import httpStatus from "http-status";
import { createContext, useState } from "react";
import { useNavigate } from "react-router-dom";

// API base URL
const server = "http://localhost:8000";

// axios instance
const client = axios.create({
  baseURL: `${server}/api/v1/users`,
});

// ✅ Context (DEFAULT EXPORT STYLE = safest)
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [userData, setUserData] = useState(null);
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
    } catch (err) {
      throw err?.response?.data?.message || "Registration failed";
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

        navigate("/home");
      }
    } catch (err) {
      throw err?.response?.data?.message || "Login failed";
    }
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
      throw err?.response?.data?.message || "Failed to fetch history";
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
      throw err?.response?.data?.message || "Failed to add history";
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userData,
        setUserData,
        handleRegister,
        handleLogin,
        getHistoryOfUser,
        addToUserHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
