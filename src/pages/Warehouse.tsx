
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./Warehouse.css";

interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  status: string;
}

interface WarehouseLocation {
  id: number;
  code: string;
  row: number;
  column: number;
  is_transfer_point: boolean;
  occupancy_status: "TRANSFER_POINT" | "OCCUPIED" | "FREE";
  pallet: Pallet | null;
}

function Warehouse() {
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [selected, setSelected] = useState<WarehouseLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLocations = useCallback(async () => {
    try {
      const response = await api.get<WarehouseLocation[]>("/warehouse/");
      setLocations(response.data);

      setSelected((current) => {
        if (!current) return null;
        return response.data.find((item) => item.id === current.id) ?? null;
      });

      setError("");
    } catch {
      setError("Unable to load warehouse locations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocations();
    const interval = window.setInterval(fetchLocations, 5000);
    return () => window.clearInterval(interval);
  }, [fetchLocations]);

  const occupied = locations.filter(
    (item) => item.occupancy_status === "OCCUPIED"
  ).length;

  const free = locations.filter(
    (item) => item.occupancy_status === "FREE"
  ).length;

  if (loading) {
    return <div className="warehouse-message">Loading warehouse...</div>;
  }

  return (
    <div className="warehouse-page">
      <header className="warehouse-header">
        <div>
          <h1>Warehouse Layout</h1>
          <p>Monitor all warehouse storage locations.</p>
        </div>
        <button onClick={fetchLocations}>↻ Refresh</button>
      </header>

      {error && <div className="warehouse-error">{error}</div>}

      <section className="warehouse-summary">
        <div className="warehouse-summary-card">
          <span>Total Storage Locations</span>
          <strong>{locations.filter((item) => !item.is_transfer_point).length}</strong>
        </div>
        <div className="warehouse-summary-card occupied-summary">
          <span>Occupied</span>
          <strong>{occupied}</strong>
        </div>
        <div className="warehouse-summary-card free-summary">
          <span>Free</span>
          <strong>{free}</strong>
        </div>
      </section>

      <div className="warehouse-content">
        <section className="warehouse-grid-card">
          <div className="warehouse-card-heading">
            <h2>5 × 5 Warehouse Grid</h2>
            <div className="warehouse-legend">
              <span><i className="legend-transfer" /> Transfer</span>
              <span><i className="legend-free" /> Free</span>
              <span><i className="legend-occupied" /> Occupied</span>
            </div>
          </div>

          <div className="warehouse-grid">
            {locations.map((location) => (
              <button
                key={location.id}
                type="button"
                className={[
                  "warehouse-cell",
                  location.occupancy_status.toLowerCase().replace("_", "-"),
                  selected?.id === location.id ? "selected" : "",
                ].join(" ")}
                onClick={() => setSelected(location)}
                aria-label={`${location.code}: ${location.occupancy_status}`}
              >
                <strong>{location.code}</strong>
                <span>
                  {location.is_transfer_point
                    ? "Transfer"
                    : location.occupancy_status === "OCCUPIED"
                      ? "Occupied"
                      : "Free"}
                </span>
              </button>
            ))}
          </div>

          <p className="warehouse-grid-note">
            Select any cell to view its details.
          </p>
        </section>

        <section className="location-details-card">
          <h2>Location Details</h2>

          {selected ? (
            <>
              <div className="location-code">{selected.code}</div>
              <p>
                <strong>Position:</strong> Row {selected.row}, Column{" "}
                {selected.column}
              </p>
              <p>
                <strong>Status:</strong> {selected.occupancy_status}
              </p>

              {selected.is_transfer_point ? (
                <div className="detail-notice">
                  This is the warehouse transfer point. Pallets cannot be
                  stored here.
                </div>
              ) : selected.pallet ? (
                <div className="pallet-details">
                  <h3>Pallet Information</h3>
                  <p><strong>Pallet Number:</strong> {selected.pallet.pallet_number}</p>
                  <p><strong>Barcode:</strong> {selected.pallet.barcode}</p>
                  <p><strong>Product:</strong> {selected.pallet.product_name}</p>
                  <p><strong>Quantity:</strong> {selected.pallet.quantity}</p>
                </div>
              ) : (
                <div className="detail-notice free-notice">
                  This storage location is currently free.
                </div>
              )}
            </>
          ) : (
            <p className="empty-selection">
              Select a warehouse cell to view its details.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default Warehouse;
