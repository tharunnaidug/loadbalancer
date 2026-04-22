import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar
} from "recharts";

/* 🔥 SINGLE GLOBAL SOCKET */
const socket = io("http://localhost:5000", {
  transports: ["polling"]
});

function App() {
  const [logs, setLogs] = useState([]);
  const [algorithm, setAlgorithm] = useState("round-robin");

  const [servers, setServers] = useState({
    "Server 1": { load: 0, status: true, times: [] },
    "Server 2": { load: 0, status: true, times: [] },
    "Server 3": { load: 0, status: true, times: [] }
  });

  const [activeServer, setActiveServer] = useState(null);
  const [avgTime, setAvgTime] = useState(0);
  const [chartData, setChartData] = useState([]);
  const [speed, setSpeed] = useState(0);

  /* 🔥 REQUEST LOCK (PREVENT DOUBLE CALLS) */
  const requestLock = useRef(false);

  /* 🔥 SOCKET LISTENERS (ONLY ONCE) */
  useEffect(() => {
    const handleRequestUpdate = (data) => {
      setAlgorithm(data.algorithm);

      setLogs(prev => [
        `(${data.algorithm}) → ${data.routedTo} (${data.responseTime}ms)`,
        ...prev.slice(0, 20)
      ]);

      setActiveServer(data.routedTo);

      setServers(prev => {
        const updated = { ...prev };
        const s = updated[data.routedTo];

        const newTimes = [...s.times, data.responseTime].slice(-20);
        s.times = newTimes;
        s.load += 1;
        s.avg = newTimes.reduce((a, b) => a + b, 0) / newTimes.length;

        return updated;
      });

      setChartData(prev => {
        const updated = [
          ...prev.slice(-20),
          {
            time: new Date().toLocaleTimeString(),
            value: data.responseTime
          }
        ];

        const values = updated.map(d => d.value);
        const avg =
          values.reduce((a, b) => a + b, 0) / values.length;

        setAvgTime(avg.toFixed(2));

        return updated;
      });
    };

    const handleHealthUpdate = (serverList) => {
      setServers(prev => {
        const updated = { ...prev };
        serverList.forEach((s, i) => {
          updated[`Server ${i + 1}`].status = s.alive;
        });
        return updated;
      });
    };

    socket.on("requestUpdate", handleRequestUpdate);
    socket.on("healthUpdate", handleHealthUpdate);

    return () => {
      socket.off("requestUpdate", handleRequestUpdate);
      socket.off("healthUpdate", handleHealthUpdate);
    };
  }, []);

  /* 🔥 MANUAL REQUEST */
  const sendRequest = async () => {
    if (requestLock.current) return;

    requestLock.current = true;

    try {
      await fetch("http://localhost:5000");
    } catch (err) {
      console.error(err);
    }

    setTimeout(() => {
      requestLock.current = false;
    }, 150);
  };

  /* 🔥 AUTO TRAFFIC */
  useEffect(() => {
    if (speed <= 0) return;

    const interval = setInterval(() => {
      sendRequest();
    }, 1000 / speed);

    return () => clearInterval(interval);
  }, [speed]);

  return (
    <div style={styles.wrapper}>
      <div style={styles.container}>
        <h1>Load Balancer Dashboard</h1>

        {/* Algorithm */}
        <p style={styles.algorithm}>
          Active Algorithm: <strong>{algorithm}</strong>
        </p>

        {/* Buttons */}
        <div style={styles.controls}>
          <button style={styles.primaryBtn} onClick={sendRequest}>
            Send Request
          </button>

          <button style={styles.secondaryBtn}
            onClick={() => fetch("http://localhost:5000/set-algorithm/round-robin")}>
            Round Robin
          </button>

          <button style={styles.secondaryBtn}
            onClick={() => fetch("http://localhost:5000/set-algorithm/least-connections")}>
            Least Connections
          </button>
        </div>

        {/* Slider */}
        <div style={{ marginBottom: "20px" }}>
          Traffic: {speed} req/s
          <input
            type="range"
            min="0"
            max="10"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </div>

        {/* Servers */}
        <div style={styles.serverGrid}>
          {Object.entries(servers).map(([name, data]) => (
            <div
              key={name}
              style={{
                ...styles.card,
                ...(name === activeServer && styles.activeCard)
              }}
            >
              <h3>{name}</h3>
              <p>Load: {data.load}</p>
              <p>{data.status ? "Active" : "Down"}</p>
              <p>{data.avg ? data.avg.toFixed(2) : 0} ms</p>
            </div>
          ))}
        </div>

        {/* Metrics */}
        <div style={styles.metrics}>
          Global Avg Response: {avgTime} ms
        </div>

        {/* Charts */}
        <div style={styles.charts}>
          <LineChart width={350} height={220} data={chartData}>
            <CartesianGrid stroke="#1f2937" />
            <XAxis dataKey="time" hide />
            <YAxis />
            <Tooltip contentStyle={{
              background: "white",
              color: "black"
            }} />
            <Line type="monotone" dataKey="value" stroke="#6366f1" />
          </LineChart>

          <BarChart width={350} height={220}
            data={Object.entries(servers).map(([name, s]) => ({
              name,
              load: s.load
            }))}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip contentStyle={{
              background: "white",
              color: "black"
            }} />
            <Bar dataKey="load" fill="#6366f1" />
          </BarChart>
        </div>

        {/* Logs */}
        <h3 style={{ marginTop: "20px" }}>Logs</h3>

        <div style={styles.logs}>
          {logs.map((l, i) => <p key={i}>{l}</p>)}
        </div>

        <div style={{ height: "40px" }}></div>
      </div>
    </div>
  );
}

/* 🔥 STYLES */
const styles = {
  wrapper: {
    background: "#0B0F19",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center"
  },
  container: {
    width: "1000px",
    color: "#E5E7EB",
    textAlign: "center",
    marginTop: "30px"
  },
  algorithm: {
    marginBottom: "10px",
    color: "#9CA3AF"
  },
  controls: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "15px"
  },
  primaryBtn: {
    background: "#6366f1",
    border: "none",
    padding: "10px 18px",
    borderRadius: "8px",
    color: "white",
    cursor: "pointer"
  },
  secondaryBtn: {
    background: "transparent",
    border: "1px solid #374151",
    padding: "10px 18px",
    borderRadius: "8px",
    color: "#E5E7EB",
    cursor: "pointer"
  },
  serverGrid: {
    display: "flex",
    justifyContent: "center",
    gap: "20px"
  },
  card: {
    background: "#121826",
    padding: "20px",
    borderRadius: "12px",
    width: "180px"
  },
  activeCard: {
    border: "2px solid #6366f1"
  },
  metrics: {
    marginTop: "20px",
    fontSize: "18px"
  },
  charts: {
    display: "flex",
    justifyContent: "center",
    gap: "40px",
    marginTop: "20px"
  },
  logs: {
    marginTop: "10px",
    height: "150px",
    overflow: "auto",
    background: "#121826",
    padding: "10px",
    borderRadius: "8px"
  }
};

export default App;