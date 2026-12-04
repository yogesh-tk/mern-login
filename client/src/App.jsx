import { useEffect, useState } from "react";
import axios from "axios";
import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

function getStoredToken() {
  return sessionStorage.getItem("token");
}

function AuthPage({ mode, onLogin }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";

      const payload = isRegister
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await api.post(endpoint, payload);

      onLogin(response.data.token, response.data.user);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data?.message || "The request could not be completed."
        );
      } else if (err.code === "ECONNABORTED") {
        setError("The request timed out. Please try again.");
      } else {
        setError(
          "Unable to connect to the server. Check that the backend is running."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <Link className="brand" to="/">
          MERN<span>.</span>
        </Link>

        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>

        <p className="subtitle">
          {isRegister
            ? "Register to start using your account."
            : "Sign in to access your dashboard."}
        </p>

        {isRegister && (
          <label>
            Full name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength={100}
              required
            />
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={
              isRegister ? "At least 8 characters" : "Enter your password"
            }
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? 8 : undefined}
            maxLength={isRegister ? 72 : undefined}
            required
          />
        </label>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <button className="primary-button" type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : isRegister
              ? "Create account"
              : "Sign in"}
        </button>

        <p className="switch-text">
          {isRegister
            ? "Already have an account? "
            : "Don't have an account? "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Register"}
          </Link>
        </p>
      </form>
    </main>
  );
}

function Dashboard({ user, onLogout }) {
  return (
    <main className="dashboard-page">
      <nav className="navbar">
        <Link className="brand" to="/dashboard">
          MERN<span>.</span>
        </Link>

        <button className="logout-button" onClick={onLogout}>
          Log out
        </button>
      </nav>

      <section className="dashboard-content">
        <div className="success-icon" aria-hidden="true">✓</div>
        <p className="eyebrow">YOUR DASHBOARD</p>
        <h1>Welcome, {user.name}!</h1>
        <p className="subtitle">
          You have successfully signed in to your account.
        </p>

        <div className="profile-card">
          <h2>Account information</h2>

          <div className="profile-row">
            <span>Full name</span>
            <strong>{user.name}</strong>
          </div>

          <div className="profile-row">
            <span>Email address</span>
            <strong>{user.email}</strong>
          </div>

          <div className="profile-row">
            <span>Account status</span>
            <strong className="active">Authenticated</strong>
          </div>
        </div>
      </section>
    </main>
  );
}

function App() {
  const [token, setToken] = useState(getStoredToken);
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(getStoredToken()));

  function handleLogin(newToken, newUser) {
    sessionStorage.setItem("token", newToken);
    setUser(newUser);
    setToken(newToken);
  }

  function handleLogout() {
    sessionStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    if (!token) {
      setUser(null);
      setChecking(false);
      return;
    }

    let cancelled = false;

    async function loadUser() {
      setChecking(true);

      try {
        const response = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!cancelled) {
          setUser(response.data.user);
        }
      } catch {
        if (!cancelled) {
          sessionStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (checking) {
    return <main className="loading">Loading your account...</main>;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={token && user ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/register"
        element={
          token && user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="register" onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/login"
        element={
          token && user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="login" onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          token && user ? (
            <Dashboard user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
