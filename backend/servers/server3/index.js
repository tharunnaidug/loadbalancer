import express from "express";

const app = express();

let requestCount = 0;

app.get("/", async (req, res) => {

  await new Promise(resolve =>
    setTimeout(resolve, 1500)
  );

  requestCount++;

  res.json({
    server: "Server 3",
    requestsHandled: requestCount
  });

});

app.get("/health", (req, res) => {
  res.sendStatus(200);
});

app.listen(5003, () =>
  console.log("Server 3 running on 5003")
);