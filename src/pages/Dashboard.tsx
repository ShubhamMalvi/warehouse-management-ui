
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import api from "../services/api";
import "./Dashboard.css";

interface DashboardStats {
  total_locations: number;
  occupied_locations: number;
  free_locations: number;
  total_pallets: number;
  in_stock_pallets: number;
  unloaded_pallets: number;
}

interface OccupancyRecord {
  date: string;
  occupied_count: number;
  free_count: number;
}

interface UserData {
  username?: string;
  role?: string;
}

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<OccupancyRecord[]>([]);
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [statsResponse, historyResponse] = await Promise.all([
        api.get("/dashboard/stats/"),
        api.get("/dashboard/occupancy-history/"),
      ]);

      setStats(statsResponse.data);

      setHistory(
        Array.isArray(historyResponse.data)
          ? historyResponse.data
          : historyResponse.data.results ?? []
      );

      setError("");
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError("Unable to load dashboard information. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }

    void loadDashboard();

    const interval = window.setInterval(() => {
      void loadDashboard();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [loadDashboard]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const cards = [
    {
      title: "Total Locations",
      value: stats?.total_locations ?? 0,
      color: "#1976d2",
    },
    {
      title: "Occupied Locations",
      value: stats?.occupied_locations ?? 0,
      color: "#ed6c02",
    },
    {
      title: "Free Locations",
      value: stats?.free_locations ?? 0,
      color: "#2e7d32",
    },
    {
      title: "Total Pallets",
      value: stats?.total_pallets ?? 0,
      color: "#7b1fa2",
    },
    {
      title: "Pallets In Stock",
      value: stats?.in_stock_pallets ?? 0,
      color: "#0288d1",
    },
    {
      title: "Unloaded Pallets",
      value: stats?.unloaded_pallets ?? 0,
      color: "#616161",
    },
  ];

  if (loading) {
    return (
      <Box className="dashboard-loading">
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>
          Loading dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="dashboard-container">
      <Box className="dashboard-sidebar">
        <Typography variant="h5" className="sidebar-title">
          Warehouse
        </Typography>

        <Typography className="sidebar-subtitle">
          Management System
        </Typography>

        <Box className="sidebar-navigation">
          <Link to="/dashboard" className="nav-link active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/warehouse" className="nav-link">
            <span>▥</span> Warehouse
          </Link>

          <Link to="/pallets" className="nav-link">
            <span>▣</span> Pallets
          </Link>

          <Link to="/shuttles" className="nav-link">
            <span>⇄</span> Shuttles
          </Link>

          {user?.role === "ADMIN" && (
            <Link to="/users" className="nav-link">
              <span>♙</span> Users
            </Link>
          )}
        </Box>

        <Box className="sidebar-user">
          <Typography variant="body2">
            {user?.username ?? "User"}
          </Typography>

          <Typography variant="caption">
            {user?.role ?? "Account"}
          </Typography>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </Box>
      </Box>

      <Box className="dashboard-main">
        <Box className="dashboard-header">
          <Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: "bold" }}
            >
              Dashboard
            </Typography>

            <Typography color="text.secondary">
              Warehouse overview and occupancy information
            </Typography>
          </Box>

          <Typography variant="body2" color="text.secondary">
            Welcome, {user?.username ?? "User"}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Typography
          variant="h6"
          sx={{ fontWeight: "bold", mb: 2 }}
        >
          Warehouse Statistics
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          {cards.map((card) => (
            <Card className="stat-card" key={card.title}>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  {card.title}
                </Typography>

                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: "bold",
                    color: card.color,
                    mt: 1,
                  }}
                >
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Card className="chart-card">
          <CardContent>
            <Typography
              variant="h6"
              sx={{ fontWeight: "bold", mb: 1 }}
            >
              Warehouse Occupancy History
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Daily occupied and free storage locations over the last 7 days.
            </Typography>

            {history.length === 0 ? (
              <Box className="chart-empty">
                <Typography color="text.secondary">
                  No occupancy history available yet.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ width: "100%", height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={history}
                    margin={{
                      top: 10,
                      right: 20,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis
                      dataKey="date"
                      tickFormatter={(value: string) =>
                        new Date(`${value}T00:00:00`).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                          }
                        )
                      }
                    />

                    <YAxis allowDecimals={false} />

                    <Tooltip
                      labelFormatter={(value) =>
                        new Date(`${value}T00:00:00`).toLocaleDateString(
                          "en-IN"
                        )
                      }
                    />

                    <Legend />

                    <Area
                      type="monotone"
                      dataKey="occupied_count"
                      name="Occupied"
                      stroke="#ed6c02"
                      fill="#ed6c02"
                      fillOpacity={0.2}
                    />

                    <Area
                      type="monotone"
                      dataKey="free_count"
                      name="Free"
                      stroke="#2e7d32"
                      fill="#2e7d32"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>

        <Typography
          variant="caption"
          color="text.secondary"
          className="dashboard-footer"
        >
          Dashboard refreshes automatically every 5 seconds. Occupancy history
          displays daily recorded snapshots.
        </Typography>
      </Box>
    </Box>
  );
}

export default Dashboard;
