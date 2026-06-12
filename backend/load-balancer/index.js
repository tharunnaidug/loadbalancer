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

const servers = [
  { url: "http://localhost:5001", alive: true },
  { url: "http://localhost:5002", alive: true },
  { url: "http://localhost:5003", alive: true }
];

const MAX_CONNECTIONS_PER_SERVER = 3;
const MAX_QUEUE_LENGTH = 100;

let current = 0;
let algorithm = "round-robin";
let connectionCounts = [0, 0, 0];
let requestQueue = [];
let totalReceivedRequests = 0;
let droppedRequests = 0;
let totalWaitingTime = 0;
let completedRequests = 0;
let trafficTimer = null;
let trafficRate = 0;
let statsTimer = null;

io.on("connection", () => {
  console.log("Client connected");
  emitStatsUpdate();
  emitConnectionsUpdate();
});

const getAvgWaitingTime = () =>
  completedRequests === 0
    ? 0
    : (totalWaitingTime / completedRequests).toFixed(2);

const getStats = () => ({
  algorithm,
  trafficRate,
  queueLength: requestQueue.length,
  maxQueueLength: MAX_QUEUE_LENGTH,
  queueFull: requestQueue.length >= MAX_QUEUE_LENGTH,
  maxConnectionsPerServer: MAX_CONNECTIONS_PER_SERVER,
  avgWaitingTime: getAvgWaitingTime(),
  activeConnections: [...connectionCounts],
  completedRequests,
  totalReceivedRequests,
  droppedRequests,
  servers
});

const emitStatsUpdate = () => {
  io.emit("statsUpdate", getStats());
  io.emit("queueUpdate", {
    queueLength: requestQueue.length,
    maxQueueLength: MAX_QUEUE_LENGTH,
    queueFull: requestQueue.length >= MAX_QUEUE_LENGTH,
    maxConnectionsPerServer: MAX_CONNECTIONS_PER_SERVER,
    avgWaitingTime: getAvgWaitingTime(),
    totalReceivedRequests,
    completedRequests,
    droppedRequests
  });
};

const scheduleStatsUpdate = () => {
  if (statsTimer) return;

  statsTimer = setTimeout(() => {
    statsTimer = null;
    emitStatsUpdate();
  }, 250);
};

const emitConnectionsUpdate = () => {
  io.emit("connectionsUpdate", [...connectionCounts]);
};

const getAvailableServers = () =>
  servers
    .map((s, i) => ({ ...s, index: i }))
    .filter(
      s => s.alive && connectionCounts[s.index] < MAX_CONNECTIONS_PER_SERVER
    );

const chooseServer = () => {
  if (algorithm === "round-robin") {
    for (let attempts = 0; attempts < servers.length; attempts++) {
      const index = current % servers.length;
      const server = servers[index];

      if (!server.alive) {
        current++;
        continue;
      }

      if (connectionCounts[index] >= MAX_CONNECTIONS_PER_SERVER) {
        return null;
      }

      current++;
      return {
        ...server,
        index
      };
    }

    return null;
  }

  const availableServers = getAvailableServers();

  if (availableServers.length === 0) {
    return null;
  }

  let min = Infinity;

  availableServers.forEach((s) => {
    if (connectionCounts[s.index] < min) {
      min = connectionCounts[s.index];
    }
  });

  const candidates = availableServers.filter(
    s => connectionCounts[s.index] === min
  );

  return candidates[Math.floor(Math.random() * candidates.length)];
};

const handleQueuedRequest = async (queuedRequest, chosen) => {
  const { res, queueStartTime } = queuedRequest;
  const waitingTime = Date.now() - queueStartTime;

  totalWaitingTime += waitingTime;
  completedRequests++;

  connectionCounts[chosen.index]++;
  emitConnectionsUpdate();
  scheduleStatsUpdate();

  const start = Date.now();

  try {
    const response = await fetch(servers[chosen.index].url);
    const data = await response.json();
    const responseTime = Date.now() - start;

    const result = {
      routedTo: data.server,
      responseTime,
      waitingTime,
      algorithm,
      activeConnections: [...connectionCounts]
    };

    io.emit("requestUpdate", result);

    if (res && !res.headersSent) {
      res.json(result);
    }
  } catch (err) {
    servers[chosen.index].alive = false;
    io.emit("healthUpdate", servers);

    console.error(err);

    if (res && !res.headersSent) {
      res.status(500).send("Error");
    }
  } finally {
    connectionCounts[chosen.index]--;
    emitConnectionsUpdate();
    processQueue();
  }
};

const processQueue = () => {
  while (requestQueue.length > 0) {
    const chosen = chooseServer();

    if (!chosen) {
      scheduleStatsUpdate();
      return;
    }

    const queuedRequest = requestQueue.shift();

    queuedRequest.started = true;
    handleQueuedRequest(queuedRequest, chosen);
  }

  scheduleStatsUpdate();
};

const enqueueRequest = (res = null) => {
  totalReceivedRequests++;

  if (requestQueue.length >= MAX_QUEUE_LENGTH) {
    droppedRequests++;
    scheduleStatsUpdate();

    if (res && !res.headersSent) {
      res.status(429).json({
        queued: false,
        error: "Queue is full",
        queueLength: requestQueue.length,
        maxQueueLength: MAX_QUEUE_LENGTH
      });
    }

    return null;
  }

  const queuedRequest = {
    res,
    queueStartTime: Date.now(),
    started: false
  };

  requestQueue.push(queuedRequest);
  scheduleStatsUpdate();
  processQueue();

  return queuedRequest;
};

const setTrafficRate = (rate) => {
  trafficRate = Math.max(0, Math.min(Number(rate) || 0, 50));

  if (trafficTimer) {
    clearInterval(trafficTimer);
    trafficTimer = null;
  }

  if (trafficRate > 0) {
    trafficTimer = setInterval(() => {
      enqueueRequest();
    }, 1000 / trafficRate);
  }

  io.emit("trafficUpdate", trafficRate);
  emitStatsUpdate();
};

const resetSimulator = () => {
  setTrafficRate(0);

  requestQueue.forEach(({ res }) => {
    if (res && !res.headersSent) {
      res.status(503).json({
        queued: false,
        error: "Simulator was reset"
      });
    }
  });

  requestQueue = [];
  totalReceivedRequests = 0;
  droppedRequests = 0;
  totalWaitingTime = 0;
  completedRequests = 0;
  current = 0;

  emitStatsUpdate();
};

setInterval(async () => {
  for (let i = 0; i < servers.length; i++) {
    try {
      await fetch(`${servers[i].url}/health`);
      servers[i].alive = true;
    } catch {
      servers[i].alive = false;
    }
  }

  io.emit("healthUpdate", servers);
  processQueue();
}, 5000);

app.get("/", (req, res) => {
  const queuedRequest = enqueueRequest(res);

  if (!queuedRequest) return;

  req.on("close", () => {
    if (queuedRequest.started || res.writableEnded) return;

    requestQueue = requestQueue.filter(item => item !== queuedRequest);
    scheduleStatsUpdate();
  });

});

app.get("/enqueue", (req, res) => {
  const queuedRequest = enqueueRequest();

  if (!queuedRequest) {
    return res.status(429).json({
      queued: false,
      error: "Queue is full",
      queueLength: requestQueue.length,
      maxQueueLength: MAX_QUEUE_LENGTH
    });
  }

  res.status(202).json({
    queued: true,
    queueLength: requestQueue.length,
    maxQueueLength: MAX_QUEUE_LENGTH
  });
});

app.get("/set-traffic/:rate", (req, res) => {
  setTrafficRate(req.params.rate);

  res.json({
    trafficRate,
    queueLength: requestQueue.length
  });
});

app.get("/status", (req, res) => {
  res.json(getStats());
});

app.get("/reset", (req, res) => {
  resetSimulator();
  res.json(getStats());
});

app.get("/set-algorithm/:type", (req, res) => {
  algorithm = req.params.type;

  console.log("Algorithm changed to:", algorithm);

  io.emit("algorithmChanged", algorithm);
  processQueue();

  res.send(`Algorithm set to ${algorithm}`);
});

server.listen(5000, () => {
  console.log("Load Balancer running on port 5000");
});
