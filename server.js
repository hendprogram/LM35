// server.js
const express = require("express");
const bodyParser = require("body-parser");
const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static("public")); // akses folder public

// ====== DATA PENYIMPANAN SENSOR ======
let lm35Data = { temperature: 0 };

// ====== ENDPOINT DHT11 ======
app.post("/lm35", (req, res) => {
  dhtData = req.body;
  console.log("DHT11 Data:", lm35Data);
  res.sendStatus(200);
});

app.get("/lm35", (req, res) => {
  res.json(dhtData);
});

// ====== ENDPOINT LM35 ======
app.post("/lm35", (req, res) => {
  lm35Data = req.body;
  console.log("LM35 Data:", lm35Data);
  res.sendStatus(200);
});

app.get("/lm35", (req, res) => {
  res.json(lm35Data);
});

// ====== JALANKAN SERVER ======
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
