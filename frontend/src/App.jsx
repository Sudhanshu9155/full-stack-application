import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMessage = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/api/message`);

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message || "Failed to fetch API response");
      } finally {
        setLoading(false);
      }
    };

    fetchMessage();
  }, []);

  return (
    <main className="container">
      <h1>Frontend - Backend Connection Status</h1>

      {loading && <p className="status loading">Loading API response...</p>}

      {error && !loading && (
        <p className="status error">Error: {error}</p>
      )}

      {data && !loading && !error && (
        <div className="card">
          <p><strong>Success:</strong> {String(data.success)}</p>
          <p><strong>Message:</strong> {data.message}</p>
        </div>
      )}
    </main>
  );
}

export default App;
