import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// 🔹 SERVERS
let servers = [
  { url: "http://localhost:5001", alive: true },
  { url: "http://localhost:5002", alive: true },
  { url: "http://localhost:5003", alive: true }
];

// 🔹 STATE
let current = 0;
let algorithm = "round-robin";
let connectionCounts = [0, 0, 0];

// 🔥 SOCKET
io.on("connection", () => {
  console.log("🔥 Client connected");
});

// 🔥 HEALTH CHECK
setInterval(async () => {
  for (let i = 0; i < servers.length; i++) {
    try {
      await fetch(servers[i].url);
      servers[i].alive = true;
    } catch {
      servers[i].alive = false;
    }
  }

  io.emit("healthUpdate", servers);
}, 5000);

// 🔥 MAIN ROUTE
app.get("/", async (req, res) => {
  try {

    // 🔥 Get only alive servers
    const aliveServers = servers
      .map((s, i) => ({ ...s, index: i }))
      .filter(s => s.alive);

    if (aliveServers.length === 0) {
      return res.status(500).send("No servers available");
    }

    let chosen;

    // 🟢 ROUND ROBIN
    if (algorithm === "round-robin") {
      chosen = aliveServers[current % aliveServers.length];
      current++;
    }

    // 🔵 LEAST CONNECTIONS (FIXED)
    else if (algorithm === "least-connections") {

      let min = Infinity;

      // find minimum
      aliveServers.forEach(s => {
        if (connectionCounts[s.index] < min) {
          min = connectionCounts[s.index];
        }
      });

      // filter all with same min
      const candidates = aliveServers.filter(
        s => connectionCounts[s.index] === min
      );

      // 🔥 random pick (IMPORTANT FIX)
      chosen = candidates[Math.floor(Math.random() * candidates.length)];
    }

    // 🔥 track active connection
    connectionCounts[chosen.index]++;

    const start = Date.now();

    const response = await fetch(servers[chosen.index].url);
    const data = await response.json();

    const responseTime = Date.now() - start;

    connectionCounts[chosen.index]--;

    const result = {
      routedTo: data.server,
      responseTime,
      algorithm
    };

    console.log("✅ ROUTED:", result);

    io.emit("requestUpdate", result);

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).send("Error");
  }
});

// 🔥 SWITCH ALGO
app.get("/set-algorithm/:type", (req, res) => {
  algorithm = req.params.type;
  console.log("⚙️ Algorithm:", algorithm);
  res.send(`Algorithm set to ${algorithm}`);
});

// 🚀 START
server.listen(5000, () => {
  console.log("🚀 Load Balancer running on port 5000");
});