# 🚀 Load Balancer Simulator

A real-time Load Balancer Simulator built using Node.js Express.js React Socket.IO and Recharts.

This project demonstrates how incoming traffic can be distributed across multiple backend servers using different load balancing algorithms. The simulator provides a live dashboard that visualizes server activity response times active connections queue statistics and overall system performance.

Developed as part of a Computer Networks academic project to understand traffic management and load balancing concepts used in modern distributed systems.

---

# 📌 Project Overview

Modern web applications receive a large number of requests from users. Sending all requests to a single server can lead to slow response times server overload and service failures.

A load balancer solves this problem by distributing incoming requests among multiple servers.

This project simulates that process and provides real-time monitoring of how requests are routed and processed.

---

# ✨ Features

## Load Balancing Algorithms

* Round Robin
* Least Connections

## Monitoring Features

* Real-time Dashboard
* Active Connection Tracking
* Response Time Monitoring
* Queue Length Monitoring
* Average Waiting Time Tracking
* Request Statistics
* Server Health Monitoring
* Traffic Generation Control
* Request Logs
* Algorithm Switching

## Dashboard Metrics

* Global Average Response Time
* Generated Requests
* Completed Requests
* Dropped Requests
* Queue Length
* Average Waiting Time
* Active Connections Per Server

---

# 🏗️ System Architecture

```text
Client
   |
   V
Load Balancer
   |
   +---- Server 1
   |
   +---- Server 2
   |
   +---- Server 3
```

The Load Balancer receives incoming requests and routes them to one of the available servers based on the selected algorithm.

---

# 🔄 Load Balancing Algorithms

## Round Robin

Requests are distributed sequentially among all available servers.

Example:

```text
Request 1 → Server 1
Request 2 → Server 2
Request 3 → Server 3
Request 4 → Server 1
```

### Advantages

* Simple to implement
* Equal request distribution

### Limitation

* Does not consider server load or response time

---

## Least Connections

Requests are routed to the server with the lowest number of active connections.

### Advantages

* Better resource utilization
* Adapts to server workload
* Improved performance under varying server speeds

### Limitation

* Slightly more complex than Round Robin

---

# 🛠️ Tech Stack

## Frontend

* React.js
* Socket.IO Client
* Recharts

## Backend

* Node.js
* Express.js
* Socket.IO

---

# 📂 Project Structure

```text
Load-Balancer/
│
├── frontend/
│   ├── src/
│   └── public/
│
├── backend/
│   ├── load-balancer/
│   ├── server1/
│   ├── server2/
│   └── server3/
│
└── README.md
```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/tharunnaidug/loadbalancer.git

cd loadbalancer
```

---

## Install Backend Dependencies

```bash
cd backend

npm install
```

Install dependencies inside all backend folders if required.

---

## Install Frontend Dependencies

```bash
cd frontend

npm install
```

---

# ▶️ Running the Project

## Start Backend Servers

Open separate terminals.

### Server 1

```bash
cd backend/server1

npm start
```

### Server 2

```bash
cd backend/server2

npm start
```

### Server 3

```bash
cd backend/server3

npm start
```

### Load Balancer

```bash
cd backend/load-balancer

npm start
```

---

## Start Frontend

```bash
cd frontend

npm start
```

Application will run at:

```text
http://localhost:3000
```

---

# 📊 Dashboard Features

The dashboard provides:

* Real-time request monitoring
* Server health status
* Active connections per server
* Request distribution visualization
* Response time graphs
* Queue statistics
* Traffic generation controls
* Request logs
* Algorithm switching

---

# 🧪 Performance Testing

The simulator was tested under the same traffic conditions using both algorithms.

| Metric                | Round Robin | Least Connections |
| --------------------- | ----------- | ----------------- |
| Average Response Time | 774.71 ms   | 729.90 ms         |
| Generated Requests    | 157         | 177               |
| Completed Requests    | 143         | 168               |
| Dropped Requests      | 14          | 9                 |
| Average Waiting Time  | 8441.94 ms  | 5775.16 ms        |

---

# 📈 Analysis

### Response Time Improvement

Least Connections reduced average response time by:

```text
774.71 - 729.90 = 44.81 ms
```

### More Requests Processed

Least Connections completed:

```text
168 - 143 = 25
```

more requests than Round Robin.

### Reduced Request Drops

Dropped requests reduced from:

```text
14 → 9
```

which shows better utilization of available servers.

### Lower Waiting Time

Average waiting time reduced from:

```text
8441.94 ms
```

to:

```text
5775.16 ms
```

This indicates that requests spent less time waiting before being processed.

---

# 📋 Observations

* Round Robin distributes requests equally without considering server load.
* Least Connections considers current server workload before routing requests.
* Faster servers naturally receive more traffic under Least Connections.
* Least Connections achieved better throughput.
* Least Connections reduced waiting time and dropped requests.
* Least Connections provided better overall performance under heavy traffic.

---

# 🎯 Learning Outcomes

This project helped in understanding:

* Load Balancing
* Client Server Architecture
* Request Routing
* Traffic Distribution
* Throughput
* Latency
* Congestion Handling
* Queue Management
* Server Health Monitoring
* Real-time Communication using WebSockets

---

# 🚀 Future Improvements

* Weighted Round Robin
* IP Hash Routing
* Sticky Sessions
* Docker Deployment
* Redis Integration
* Database Logging
* Cloud Deployment
* Advanced Analytics Dashboard

---

# 🏆 Conclusion

The Load Balancer Simulator successfully demonstrates how incoming traffic can be distributed across multiple servers using different load balancing techniques.

The implementation of Round Robin and Least Connections algorithms provides a practical understanding of traffic management in distributed systems.

Performance testing showed that Least Connections achieved lower response times fewer dropped requests and lower waiting times compared to Round Robin under the same workload.

The project demonstrates important Computer Networks concepts such as load balancing queue management traffic distribution throughput latency and server monitoring while providing a real-time visualization of system behavior.

---

# 👨‍💻 Author

Tarun G

Master of Computer Applications (MCA)

BMS College of Engineering

---

# 📜 License

This project is developed for educational and learning purposes.
