const configuredServer = import.meta.env.VITE_API_URL;
const server =
  configuredServer ||
  (import.meta.env.DEV
    ? "http://localhost:8000"
    : "https://nexus-backend-t8ow.onrender.com");

export default server;