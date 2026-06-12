import { useEffect, useState } from "react";
import io from "socket.io-client";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar
} from "recharts";

/* 🔥 SINGLE GLOBAL SOCKET */
const socket = io("http://localhost:5000", {
  transports: ["websocket", "polling"]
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
  const [totalRequests, setTotalRequests] = useState(0);
  const [totalReceivedRequests, setTotalReceivedRequests] = useState(0);
  const [droppedRequests, setDroppedRequests] = useState(0);
  const [activeConnections, setActiveConnections] = useState([0, 0, 0]);
  const [maxConnectionsPerServer, setMaxConnectionsPerServer] = useState(3);
  const [queueLength, setQueueLength] = useState(0);
  const [maxQueueLength, setMaxQueueLength] = useState(100);
  const [queueFull, setQueueFull] = useState(false);
  const [avgWaitingTime, setAvgWaitingTime] = useState(0);

  /* 🔥 SOCKET LISTENERS (ONLY ONCE) */
  useEffect(() => {
    const handleRequestUpdate = (data) => {
      setTotalRequests(prev => prev + 1);
      setAlgorithm(data.algorithm);

      setLogs(prev => [
        {
          id: `${Date.now()}-${Math.random()}`,
          algorithm: data.algorithm,
          routedTo: data.routedTo,
          responseTime: data.responseTime,
          waitingTime: data.waitingTime,
          time: new Date().toLocaleTimeString()
        },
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
    socket.on("connectionsUpdate", (connections) => {
      setActiveConnections(connections);
    });

    socket.on("algorithmChanged", (algo) => {
      setAlgorithm(algo);
    });

    socket.on("statsUpdate", (data) => {
      setAlgorithm(data.algorithm);
      setSpeed(data.trafficRate);
      setQueueLength(data.queueLength);
      setMaxQueueLength(data.maxQueueLength);
      setQueueFull(data.queueFull);
      setAvgWaitingTime(data.avgWaitingTime);
      setActiveConnections(data.activeConnections);
      setMaxConnectionsPerServer(data.maxConnectionsPerServer || 3);
      setTotalRequests(data.completedRequests);
      setTotalReceivedRequests(data.totalReceivedRequests);
      setDroppedRequests(data.droppedRequests);
    });

    socket.on("queueUpdate", (data) => {
      setQueueLength(data.queueLength);
      setMaxQueueLength(data.maxQueueLength || 100);
      setQueueFull(Boolean(data.queueFull));
      setMaxConnectionsPerServer(data.maxConnectionsPerServer || 3);
      setAvgWaitingTime(data.avgWaitingTime);
      setTotalReceivedRequests(data.totalReceivedRequests || 0);
      setDroppedRequests(data.droppedRequests || 0);
    });

    return () => {
      socket.off("requestUpdate", handleRequestUpdate);
      socket.off("healthUpdate", handleHealthUpdate);
      socket.off("algorithmChanged");
      socket.off("connectionsUpdate");
      socket.off("statsUpdate");
      socket.off("queueUpdate");
    };

  }, []);

  /* 🔥 MANUAL REQUEST */
  const sendRequest = () => {
    fetch("http://localhost:5000/enqueue").catch((err) => {
      console.error(err);
    });
  };

  const resetSimulator = () => {
    fetch("http://localhost:5000/reset")
      .then(() => {
        setLogs([]);
        setActiveServer(null);
        setAvgTime(0);
        setChartData([]);
        setTotalRequests(0);
        setTotalReceivedRequests(0);
        setDroppedRequests(0);
        setQueueLength(0);
        setQueueFull(false);
        setSpeed(0);
        setServers(prev => {
          const updated = { ...prev };
          Object.keys(updated).forEach((name) => {
            updated[name] = {
              ...updated[name],
              load: 0,
              times: [],
              avg: 0
            };
          });
          return updated;
        });
      })
      .catch((err) => {
        console.error(err);
      });
  };

  /* 🔥 AUTO TRAFFIC */
  useEffect(() => {
    fetch(`http://localhost:5000/set-traffic/${speed}`).catch((err) => {
      console.error(err);
    });
  }, [speed]);

  return (
    <div style={styles.wrapper}>
      <div style={styles.container}>
        <h1>Load Balancer Dashboard</h1>

        {/* Algorithm */}
        <p style={styles.algorithm}>
          Active Algorithm:
          <strong
            style={{
              color: "#6366f1",
              marginLeft: "6px"
            }}
          >
            {algorithm}
          </strong>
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

          <button style={styles.secondaryBtn} onClick={resetSimulator}>
            Reset
          </button>
        </div>

        {/* Slider */}
        <div style={{ marginBottom: "20px" }}>
          Traffic: {speed} req/s
          <input
            type="range"
            min="0"
            max="30"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </div>

        {/* Servers */}
        <div style={styles.serverGrid}>
          {Object.entries(servers).map(([name, data], index) => (
            <div
              key={name}
              style={{
                ...styles.card,
                ...(name === activeServer && styles.activeCard)
              }}
            >
              <h3>{name}</h3>
              <p>Requests Handled: {data.load}</p>

              <p
                style={{
                  color: "#60a5fa",
                  fontWeight: "bold",
                  marginTop: "6px"
                }}
              >
                Active Connections: {activeConnections[index]}/{maxConnectionsPerServer}
              </p>
              <p
                style={{
                  color: data.status ? "#22c55e" : "#ef4444",
                  fontWeight: "bold"
                }}
              >
                {data.status ? "🟢 Active" : "🔴 Down"}
              </p>
              <p>{data.avg ? data.avg.toFixed(2) : 0} ms</p>
            </div>
          ))}
        </div>

        {/* Metrics */}
        <div style={styles.metrics}>
          <div>Global Avg Response: {avgTime} ms</div>

          <div style={{ marginTop: "8px" }}>
            Generated Requests: {totalReceivedRequests}
          </div>

          <div style={{ marginTop: "8px" }}>
            Completed Requests: {totalRequests}
          </div>

          <div
            style={{
              marginTop: "8px",
              color: droppedRequests > 0 ? "#f97316" : "#E5E7EB"
            }}
          >
            Dropped Requests: {droppedRequests}
          </div>

          <div
            style={{
              marginTop: "8px",
              color: queueFull ? "#ef4444" : "#E5E7EB",
              fontWeight: queueFull ? "bold" : "normal"
            }}
          >
            Queue Length: {queueLength}/{maxQueueLength}
          </div>

          <div style={{ marginTop: "8px" }}>
            Avg Waiting Time: {avgWaitingTime} ms
          </div>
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
              requestsHandled: s.load
            }))}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip
              formatter={(value) => [value, "Requests Handled"]}
              contentStyle={{
                background: "white",
                color: "black"
              }}
            />
            <Bar dataKey="requestsHandled" name="Requests Handled" fill="#6366f1" />
          </BarChart>
        </div>

        {/* Logs */}
        <h3 style={{ marginTop: "20px" }}>Logs</h3>

        <div style={styles.logs}>
          {logs.length === 0 ? (
            <div style={styles.emptyLog}>No requests yet</div>
          ) : (
            logs.map((log) => (
              <div key={log.id} style={styles.logRow}>
                <div style={styles.logMain}>
                  <span style={styles.logServer}>{log.routedTo}</span>
                  <span style={styles.logAlgorithm}>{log.algorithm}</span>
                </div>

                <div style={styles.logStats}>
                  <span style={styles.logChip}>Response {log.responseTime}ms</span>
                  <span style={styles.logChip}>Waited {log.waitingTime}ms</span>
                  <span style={styles.logTime}>{log.time}</span>
                </div>
              </div>
            ))
          )}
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
    height: "360px",
    overflow: "auto",
    background: "#121826",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #1f2937",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    textAlign: "left"
  },
  emptyLog: {
    color: "#6B7280",
    textAlign: "center",
    paddingTop: "70px"
  },
  logRow: {
    background: "#0B0F19",
    border: "1px solid #243044",
    borderRadius: "8px",
    padding: "16px 18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px"
  },
  logMain: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    minWidth: "190px"
  },
  logServer: {
    color: "#E5E7EB",
    fontWeight: "bold",
    fontSize: "15px"
  },
  logAlgorithm: {
    color: "#A5B4FC",
    background: "#1f2347",
    border: "1px solid #3730a3",
    borderRadius: "999px",
    padding: "5px 10px",
    fontSize: "13px",
    fontWeight: "bold"
  },
  logStats: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: "8px"
  },
  logChip: {
    color: "#D1D5DB",
    background: "#182033",
    border: "1px solid #2D3A52",
    borderRadius: "6px",
    padding: "6px 10px",
    fontSize: "13px",
    fontWeight: "500"
  },
  logTime: {
    color: "#9CA3AF",
    fontSize: "13px",
    minWidth: "90px",
    textAlign: "right"
  }
};

export default App;
