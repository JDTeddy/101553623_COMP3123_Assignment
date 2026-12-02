const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // Read the token on start-up so the session survives a page refresh
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const navigate = useNavigate();
  const toast = useToast();

  const saveSession = useCallback((newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    navigate("/login", { replace: true }); // Back button cannot return to a protected page
  }, [navigate]);

  // The Axios interceptor fires this when the backend answers 401
  useEffect(() => {
    const onExpired = () => {
      setToken(null);
      toast.error("Your session has expired. Please log in again.");
      navigate("/login", { replace: true });
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [navigate, toast]);

  return (
    <AuthContext.Provider value={{ token, isAuthenticated: Boolean(token), saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}