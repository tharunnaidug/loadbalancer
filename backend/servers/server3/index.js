import express from "express";
const app = express();

let requestCount = 0;

app.get("/", (req, res) => {
  requestCount++;
  res.json({
    server: "Server 3",
    requestsHandled: requestCount
  });
});

app.listen(5003, () => console.log("Server 3 running on 5003"));
app.listen(5003, () => console.log("Server 3 running on 5003"));