
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./Shuttles.css";

interface Shuttle {
  id: number;
  identifier: string;
  status: "IDLE" | "MOVING" | "MAINTENANCE";
  battery_percentage: number;
  updated_at: string;
}

function Shuttles() {
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchShuttles = useCallback(async () => {
    try {
      const response = await api.get<Shuttle[]>("/warehouse/shuttles/");
      setShuttles(response.data);
      setError("");
    } catch {
      setError("Unable to load shuttle information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShuttles();

    const interval = window.setInterval(fetchShuttles, 5000);

    return () => window.clearInterval(interval);
  }, [fetchShuttles]);

  const idleCount = shuttles.filter(
    (shuttle) => shuttle.status === "IDLE"
  ).length;

  const movingCount = shuttles.filter(
    (shuttle) => shuttle.status === "MOVING"
  ).length;

  const maintenanceCount = shuttles.filter(
    (shuttle) => shuttle.status === "MAINTENANCE"
  ).length;

  if (loading) {
    return <div className="shuttle-message">Loading shuttles...</div>;
  }

  return (
    <div className="shuttle-page">
      <header className="shuttle-header">
        <div>
          <h1>Shuttle Management</h1>
          <p>Monitor warehouse shuttle status and battery levels.</p>
        </div>

        <button onClick={fetchShuttles}>↻ Refresh</button>
      </header>

      {error && <div className="shuttle-error">{error}</div>}

      <section className="shuttle-summary">
        <article className="shuttle-summary-card">
          <span>Total Shuttles</span>
          <strong>{shuttles.length}</strong>
        </article>

        <article className="shuttle-summary-card">
          <span>Idle</span>
          <strong className="shuttle-idle-count">{idleCount}</strong>
        </article>

        <article className="shuttle-summary-card">
          <span>Moving</span>
          <strong className="shuttle-moving-count">{movingCount}</strong>
        </article>

        <article className="shuttle-summary-card">
          <span>Maintenance</span>
          <strong className="shuttle-maintenance-count">
            {maintenanceCount}
          </strong>
        </article>
      </section>

      <section className="shuttle-list-card">
        <h2>Shuttle Records</h2>
        <p className="shuttle-description">
          Current shuttle information from the warehouse system.
        </p>

        {shuttles.length === 0 ? (
          <div className="shuttle-empty">
            No shuttles are registered.
          </div>
        ) : (
          <div className="shuttle-grid">
            {shuttles.map((shuttle) => (
              <article className="shuttle-card" key={shuttle.id}>
                <div className="shuttle-card-heading">
                  <div className="shuttle-icon">▰</div>

                  <div>
                    <h3>{shuttle.identifier}</h3>
                    <span>Warehouse Shuttle</span>
                  </div>
                </div>

                <div className="shuttle-status-row">
                  <span>Status</span>

                  <strong
                    className={`shuttle-status shuttle-status-${shuttle.status.toLowerCase()}`}
                  >
                    {shuttle.status}
                  </strong>
                </div>

                <div className="shuttle-battery-heading">
                  <span>Battery Level</span>
                  <strong>{shuttle.battery_percentage}%</strong>
                </div>

                <div
                  className="shuttle-battery-track"
                  role="progressbar"
                  aria-label={`${shuttle.identifier} battery level`}
                  aria-valuenow={shuttle.battery_percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`shuttle-battery-fill ${
                      shuttle.battery_percentage <= 20
                        ? "battery-low"
                        : ""
                    }`}
                    style={{
                      width: `${shuttle.battery_percentage}%`,
                    }}
                  />
                </div>

                <p className="shuttle-updated">
                  Last updated:{" "}
                  {new Date(shuttle.updated_at).toLocaleString("en-IN")}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="shuttle-refresh-note">
        Shuttle information refreshes automatically every 5 seconds.
      </p>
    </div>
  );
}

export default Shuttles;
