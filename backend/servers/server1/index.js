import express from "express";

const app = express();

let requestCount = 0;

app.get("/", async (req, res) => {

  await new Promise(resolve =>
    setTimeout(resolve, 500)
  );

  requestCount++;

  res.json({
    server: "Server 1",
    requestsHandled: requestCount
  });

});

app.get("/health", (req, res) => {
  res.sendStatus(200);
});

app.listen(5001, () =>
  console.log("Server 1 running on 5001")
);