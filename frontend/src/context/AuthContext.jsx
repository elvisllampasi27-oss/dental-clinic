import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const PERMISOS = {
  admin: [
    "dashboard",
    "pacientes",
    "dentistas",
    "citas",
    "tratamientos",
    "usuarios",
    "logs",
    "perfil",
  ],
  doctor: [
    "dashboard",
    "pacientes",
    "dentistas_ver",
    "citas",
    "tratamientos",
    "logs_ver",
    "perfil",
  ],
  personal: ["dashboard", "pacientes", "citas", "pagos", "logs_ver", "perfil"],
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const saved = localStorage.getItem("user");
    if (token && saved) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setUser(JSON.parse(saved));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
  };

  const puede = (permiso) => {
    if (!user) return false;
    return PERMISOS[user.rol]?.includes(permiso) ?? false;
  };

  const esAdmin = () => user?.rol === "admin";
  const esDoctor = () => user?.rol === "doctor";
  const esPersonal = () => user?.rol === "personal";

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        puede,
        esAdmin,
        esDoctor,
        esPersonal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
