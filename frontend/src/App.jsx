import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Pacientes from "./pages/Pacientes";
import Dentistas from "./pages/Dentistas";
import Citas from "./pages/Citas";
import Tratamientos from "./pages/Tratamientos";
import HistorialPaciente from "./pages/HistorialPaciente";
import Usuarios from "./pages/Usuarios";
import Logs from "./pages/Logs";
import Perfil from "./pages/Perfil";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="pacientes" element={<Pacientes />} />
          <Route
            path="pacientes/:id/historial"
            element={<HistorialPaciente />}
          />
          <Route path="dentistas" element={<Dentistas />} />
          <Route path="citas" element={<Citas />} />
          <Route path="tratamientos" element={<Tratamientos />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="logs" element={<Logs />} />
          <Route path="perfil" element={<Perfil />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
