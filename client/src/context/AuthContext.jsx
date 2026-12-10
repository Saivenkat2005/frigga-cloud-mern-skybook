import { createContext, useContext, useEffect, useMemo, useState } from "react";
import http from "../api/http.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("skybook_token");
    if (!token) {
      setLoading(false);
      return;
    }

    http
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("skybook_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(path, credentials) {
    const { data } = await http.post(`/auth/${path}`, credentials);
    localStorage.setItem("skybook_token", data.token);
    setUser(data.user);
    return data.user;
  }

  function signOut() {
    localStorage.removeItem("skybook_token");
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn: (credentials) => authenticate("login", credentials),
      signUp: (credentials) => authenticate("register", credentials),
      signOut,
      updateUser: (nextUser) => setUser(nextUser),
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
