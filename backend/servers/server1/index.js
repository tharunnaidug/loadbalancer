import express from "express";
const app = express();

let requestCount = 0;

app.get("/", (req, res) => {
  requestCount++;
  res.json({
    server: "Server 1",
    requestsHandled: requestCount
  });
});

app.listen(5001, () => console.log("Server 1 running on 5001"));