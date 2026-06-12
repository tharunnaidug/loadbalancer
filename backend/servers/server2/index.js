import express from "express";

const app = express();

let requestCount = 0;

app.get("/", async (req, res) => {

  await new Promise(resolve =>
    setTimeout(resolve, 1000)
  );

  requestCount++;

  res.json({
    server: "Server 2",
    requestsHandled: requestCount
  });

});

app.get("/health", (req, res) => {
  res.sendStatus(200);
});

app.listen(5002, () =>
  console.log("Server 2 running on 5002")
);