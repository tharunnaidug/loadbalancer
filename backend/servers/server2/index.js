import express from "express";
const app = express();

let requestCount = 0;

app.get("/", (req, res) => {
  requestCount++;
  res.json({
    server: "Server 2",
    requestsHandled: requestCount
  });
});

app.listen(5002, () => console.log("Server 2 running on 5002"));