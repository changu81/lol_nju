import { useEffect, useState } from "react";

function Dashboard() {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await fetch("http://localhost:5000/matches");
        const data = await res.json();
        setMatches(data);
      } catch (err) {
        console.error("fetch error:", err);
      }
    };
    fetchMatches();
  }, []);

  return (
    <div style={{ padding: 30 }}>
      <h2>Match List</h2>
      {matches.length === 0 ? (
        <p>매치 로딩 중...</p>
      ) : (
        matches.map((m) => <div key={m}>{m}</div>)
      )}
    </div>
  );
}
export default Dashboard;
