
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./Users.css";

type Role = "ADMIN" | "AUDITOR" | "TECHNICIAN";

interface ManagedUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  is_active: boolean;
}

interface UserForm {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  password: string;
}

const emptyForm: UserForm = {
  username: "",
  email: "",
  first_name: "",
  last_name: "",
  role: "TECHNICIAN",
  password: "",
};

function Users() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const currentUser = (() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) as { role?: Role } : null;
    } catch {
      return null;
    }
  })();

  const isAdmin = currentUser?.role === "ADMIN";

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get<ManagedUser[]>("/auth/users/");
      setUsers(response.data);
      setError("");
    } catch {
      setError("Unable to load users. Check your Admin access and connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    } else {
      setLoading(false);
    }
  }, [fetchUsers, isAdmin]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.post("/auth/users/", form);
      setMessage("User created successfully.");
      setForm(emptyForm);
      setShowForm(false);
      await fetchUsers();
    } catch (err: unknown) {
      const data = (
        err as {
          response?: {
            data?: Record<string, string[] | string>;
          };
        }
      ).response?.data;

      if (data && typeof data === "object") {
        const firstError = Object.entries(data)
          .map(([field, value]) => {
            const detail = Array.isArray(value) ? value[0] : value;
            return `${field}: ${detail}`;
          })[0];

        setError(firstError || "Unable to create user.");
      } else {
        setError("Unable to create user. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (user: ManagedUser, role: Role) => {
    setError("");
    setMessage("");

    try {
      await api.patch(`/auth/users/${user.id}/`, { role });
      setMessage(`Role updated for ${user.username}.`);
      await fetchUsers();
    } catch {
      setError(`Unable to update the role for ${user.username}.`);
    }
  };

  const handleActiveChange = async (user: ManagedUser) => {
    setError("");
    setMessage("");

    try {
      await api.patch(`/auth/users/${user.id}/`, {
        is_active: !user.is_active,
      });
      setMessage(
        `${user.username} has been ${user.is_active ? "deactivated" : "activated"}.`
      );
      await fetchUsers();
    } catch {
      setError(`Unable to update ${user.username}.`);
    }
  };

  if (!isAdmin) {
    return (
      <div className="users-page">
        <div className="users-access-denied">
          <h1>Access Denied</h1>
          <p>Only Admin users can manage user accounts.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="users-message">Loading users...</div>;
  }

  return (
    <div className="users-page">
      <header className="users-header">
        <div>
          <h1>User Management</h1>
          <p>Create and manage warehouse system accounts.</p>
        </div>

        <button
          className="users-add-button"
          onClick={() => {
            setError("");
            setMessage("");
            setShowForm(!showForm);
          }}
        >
          + Add User
        </button>
      </header>

      {error && <div className="users-error">{error}</div>}
      {message && <div className="users-success">{message}</div>}

      <section className="users-summary">
        <article>
          <span>Total Users</span>
          <strong>{users.length}</strong>
        </article>
        <article>
          <span>Active Users</span>
          <strong>{users.filter((user) => user.is_active).length}</strong>
        </article>
        <article>
          <span>Inactive Users</span>
          <strong>{users.filter((user) => !user.is_active).length}</strong>
        </article>
      </section>

      {showForm && (
        <section className="users-form-card">
          <h2>Create New User</h2>

          <form onSubmit={handleCreate}>
            <div className="users-form-grid">
              <div>
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="first_name">First Name</label>
                <input
                  id="first_name"
                  name="first_name"
                  value={form.first_name}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="last_name">Last Name</label>
                <input
                  id="last_name"
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                >
                  <option value="ADMIN">Admin</option>
                  <option value="AUDITOR">Auditor</option>
                  <option value="TECHNICIAN">Technician</option>
                </select>
              </div>

              <div>
                <label htmlFor="password">Temporary Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className="users-form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Creating..." : "Create User"}
              </button>
              <button
                type="button"
                className="users-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="users-table-card">
        <div className="users-table-heading">
          <h2>Registered Users</h2>
          <button onClick={fetchUsers}>↻ Refresh</button>
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Name</th>
                <th>Role</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td><strong>{user.username}</strong></td>
                  <td>{user.email}</td>
                  <td>{`${user.first_name} ${user.last_name}`.trim() || "—"}</td>
                  <td>
                    <select
                      aria-label={`Role for ${user.username}`}
                      value={user.role}
                      onChange={(event) =>
                        handleRoleChange(user, event.target.value as Role)
                      }
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="AUDITOR">Auditor</option>
                      <option value="TECHNICIAN">Technician</option>
                    </select>
                  </td>
                  <td>
                    <span
                      className={`users-status ${
                        user.is_active ? "users-active" : "users-inactive"
                      }`}
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="users-toggle-button"
                      disabled={user.id === Number(
                        (() => {
                          try {
                            return JSON.parse(localStorage.getItem("user") || "{}").id;
                          } catch {
                            return -1;
                          }
                        })()
                      )}
                      onClick={() => handleActiveChange(user)}
                    >
                      {user.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="users-empty">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Users;
