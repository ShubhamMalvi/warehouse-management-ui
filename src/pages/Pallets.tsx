
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./Pallets.css";

interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location: number | null;
  location_code: string | null;
  status: "IN_STOCK" | "UNLOADED";
  created_by_username: string | null;
  created_at: string;
  unloaded_at: string | null;
}

interface WarehouseLocation {
  id: number;
  code: string;
  occupancy_status: "TRANSFER_POINT" | "OCCUPIED" | "FREE";
}

interface User {
  id: number;
  username: string;
  email: string;
  role: "ADMIN" | "AUDITOR" | "TECHNICIAN";
}

interface PalletForm {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: string;
  location: string;
}

function Pallets() {
  const [pallets, setPallets] = useState<Pallet[]>([]);
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("ALL");

  const [form, setForm] = useState<PalletForm>({
    pallet_number: "",
    barcode: "",
    product_name: "",
    quantity: "1",
    location: "",
  });

  const user: User | null = (() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) as User : null;
    } catch {
      return null;
    }
  })();

  const canManage =
    user?.role === "ADMIN" || user?.role === "TECHNICIAN";

  const fetchData = useCallback(async () => {
    try {
      const [palletResponse, locationResponse] = await Promise.all([
        api.get<Pallet[]>("/pallets/"),
        api.get<WarehouseLocation[]>("/warehouse/"),
      ]);

      setPallets(palletResponse.data);
      setLocations(locationResponse.data);
      setError("");
    } catch {
      setError("Unable to load pallet information. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    const interval = window.setInterval(fetchData, 5000);

    return () => window.clearInterval(interval);
  }, [fetchData]);

  const availableLocations = locations.filter(
    (location) =>
      location.occupancy_status === "FREE" &&
      location.code !== "A1"
  );

  const inStock = pallets.filter(
    (pallet) => pallet.status === "IN_STOCK"
  );

  const unloaded = pallets.filter(
    (pallet) => pallet.status === "UNLOADED"
  );

  const displayedPallets =
    filter === "ALL"
      ? pallets
      : pallets.filter((pallet) => pallet.status === filter);

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleLoad = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.location) {
      setError("Please select a free storage location.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.post("/pallets/", {
        pallet_number: form.pallet_number.trim(),
        barcode: form.barcode.trim(),
        product_name: form.product_name.trim(),
        quantity: Number(form.quantity),
        location: Number(form.location),
      });

      setMessage("Pallet loaded successfully.");

      setForm({
        pallet_number: "",
        barcode: "",
        product_name: "",
        quantity: "1",
        location: "",
      });

      setShowForm(false);

      await fetchData();
    } catch (err: unknown) {
      const responseError = (
        err as {
          response?: {
            data?: {
              detail?: string;
              location?: string[];
              pallet_number?: string[];
              barcode?: string[];
            };
          };
        }
      ).response?.data;

      setError(
        responseError?.detail ||
        responseError?.location?.[0] ||
        responseError?.pallet_number?.[0] ||
        responseError?.barcode?.[0] ||
        "Unable to load pallet. Check the entered information."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUnload = async (pallet: Pallet) => {
    const confirmed = window.confirm(
      `Are you sure you want to unload pallet ${pallet.pallet_number}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.post(`/pallets/${pallet.id}/unload/`);

      setMessage(`${pallet.pallet_number} unloaded successfully.`);

      await fetchData();
    } catch {
      setError("Unable to unload this pallet. Please try again.");
    }
  };

  if (loading) {
    return <div className="pallet-message">Loading pallets...</div>;
  }

  return (
    <div className="pallet-page">
      <header className="pallet-header">
        <div>
          <h1>Pallet Management</h1>
          <p>Manage warehouse pallet loading and unloading.</p>
        </div>

        <div className="pallet-header-actions">
          <button
            className="pallet-refresh-button"
            onClick={fetchData}
          >
            ↻ Refresh
          </button>

          {canManage && (
            <button
              className="pallet-add-button"
              onClick={() => {
                setError("");
                setMessage("");
                setShowForm(!showForm);
              }}
            >
              + Load Pallet
            </button>
          )}
        </div>
      </header>

      {error && <div className="pallet-error">{error}</div>}
      {message && <div className="pallet-success">{message}</div>}

      <section className="pallet-summary">
        <article className="pallet-summary-card">
          <span>Total Pallets</span>
          <strong>{pallets.length}</strong>
        </article>

        <article className="pallet-summary-card">
          <span>In Stock</span>
          <strong className="pallet-stock-count">{inStock.length}</strong>
        </article>

        <article className="pallet-summary-card">
          <span>Unloaded</span>
          <strong className="pallet-unloaded-count">{unloaded.length}</strong>
        </article>
      </section>

      {showForm && canManage && (
        <section className="pallet-form-card">
          <div className="pallet-form-heading">
            <h2>Load New Pallet</h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="pallet-close-button"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleLoad}>
            <div className="pallet-form-grid">
              <div className="pallet-form-group">
                <label htmlFor="pallet_number">Pallet Number</label>
                <input
                  id="pallet_number"
                  name="pallet_number"
                  value={form.pallet_number}
                  onChange={handleInputChange}
                  placeholder="Example: PAL003"
                  required
                  maxLength={50}
                />
              </div>

              <div className="pallet-form-group">
                <label htmlFor="barcode">Barcode</label>
                <input
                  id="barcode"
                  name="barcode"
                  value={form.barcode}
                  onChange={handleInputChange}
                  placeholder="Enter barcode"
                  required
                  maxLength={100}
                />
              </div>

              <div className="pallet-form-group">
                <label htmlFor="product_name">Product Name</label>
                <input
                  id="product_name"
                  name="product_name"
                  value={form.product_name}
                  onChange={handleInputChange}
                  placeholder="Example: Laptop"
                  required
                  maxLength={200}
                />
              </div>

              <div className="pallet-form-group">
                <label htmlFor="quantity">Quantity</label>
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="pallet-form-group">
                <label htmlFor="location">Storage Location</label>
                <select
                  id="location"
                  name="location"
                  value={form.location}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select free location</option>

                  {availableLocations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code}
                    </option>
                  ))}
                </select>

                {availableLocations.length === 0 && (
                  <small>No free storage locations available.</small>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="pallet-submit-button"
              disabled={saving || availableLocations.length === 0}
            >
              {saving ? "Loading..." : "Load Pallet"}
            </button>
          </form>
        </section>
      )}

      <section className="pallet-table-card">
        <div className="pallet-table-heading">
          <div>
            <h2>Pallet Records</h2>
            <p>View current stock and unloading history.</p>
          </div>

          <select
            className="pallet-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter pallets"
          >
            <option value="ALL">All Pallets</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="UNLOADED">Unloaded</option>
          </select>
        </div>

        <div className="pallet-table-wrapper">
          <table className="pallet-table">
            <thead>
              <tr>
                <th>Pallet Number</th>
                <th>Barcode</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Location</th>
                <th>Status</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {displayedPallets.map((pallet) => (
                <tr key={pallet.id}>
                  <td><strong>{pallet.pallet_number}</strong></td>
                  <td>{pallet.barcode}</td>
                  <td>{pallet.product_name}</td>
                  <td>{pallet.quantity}</td>
                  <td>{pallet.location_code || "—"}</td>
                  <td>
                    <span
                      className={`pallet-status ${
                        pallet.status === "IN_STOCK"
                          ? "status-in-stock"
                          : "status-unloaded"
                      }`}
                    >
                      {pallet.status === "IN_STOCK"
                        ? "In Stock"
                        : "Unloaded"}
                    </span>
                  </td>

                  {canManage && (
                    <td>
                      {pallet.status === "IN_STOCK" ? (
                        <button
                          className="pallet-unload-button"
                          onClick={() => handleUnload(pallet)}
                        >
                          Unload
                        </button>
                      ) : (
                        <span className="pallet-no-action">Completed</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}

              {displayedPallets.length === 0 && (
                <tr>
                  <td
                    colSpan={canManage ? 7 : 6}
                    className="pallet-empty"
                  >
                    No pallet records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="pallet-refresh-note">
          Pallet information refreshes automatically every 5 seconds.
        </p>
      </section>
    </div>
  );
}

export default Pallets;
