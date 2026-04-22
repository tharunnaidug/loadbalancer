# 🚀 Distributed Load Balancer with Real-Time Monitoring

A full-stack project demonstrating core concepts of **Computer Networks (CN)** by implementing a **Load Balancer** with real-time visualization.

---

## 📌 Overview

This project simulates how real-world systems distribute traffic across multiple servers using different load balancing algorithms.

It includes:

* Backend servers (simulated instances)
* A central load balancer
* A real-time frontend dashboard

---

## ⚙️ Features

### 🔄 Load Balancing Algorithms

* Round Robin
* Least Connections (with tie-breaking fix)

### 📊 Real-Time Dashboard

* Live request routing updates (Socket.IO)
* Server load visualization
* Active server highlighting
* Global and per-server response time

### 🧠 Smart Monitoring

* Health check system (detects server failures)
* Active/inactive server status

### 🎛️ Interactive Controls

* Switch algorithms dynamically
* Control traffic speed
* Manual request trigger

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Recharts (for graphs)
* Socket.IO Client

### Backend

* Node.js
* Express.js
* Socket.IO

---

## 📁 Project Structure

```
load-balancer-project/
│
├── backend/
│   ├── server1/
│   ├── server2/
│   ├── server3/
│   └── load-balancer/
│
├── frontend/
│   └── src/
│       └── App.js
│
└── README.md
```

---

## 🚀 How to Run

### 1️⃣ Install dependencies

Backend:

```bash
npm install
```

Frontend:

```bash
npm install
```

---

### 2️⃣ Start backend servers

```bash
node server1/index.js
node server2/index.js
node server3/index.js
node load-balancer/index.js
```

---

### 3️⃣ Start frontend

```bash
npm start
```

---

## 📡 How It Works

1. Client sends request to Load Balancer
2. Load Balancer selects server based on algorithm
3. Request is forwarded
4. Response is sent back
5. Real-time update is pushed via WebSockets

---

## 🧪 Example Flow

```
Client → Load Balancer → Server 2
```

Dashboard updates instantly with:

* Selected server
* Response time
* Updated load metrics

---

## 🧠 Key Learnings

* Load balancing strategies
* Real-time communication using WebSockets
* Handling race conditions & duplicate events
* System design basics

---

## 🏆 Resume Highlight

**Distributed Load Balancer with Real-Time Visualization**

* Implemented Round Robin & Least Connections algorithms
* Built real-time monitoring dashboard using Socket.IO
* Simulated server health checks and failover handling
* Visualized traffic distribution and system performance

---

## 📌 Future Improvements

* Dockerize servers
* Deploy to cloud (AWS / Render)
* Add authentication
* Use Redis for real connection tracking

---

## 👨‍💻 Author

**Tarun Naidu**

---

## ⭐ If you like this project

Give it a ⭐ on GitHub!
