const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/message", (req, res) => {
  res.json({
    success: true,
    message: "Backend connected successfully"
  });
});

app.get("/", (req, res) => {
  res.send("Backend is running. Use /api/message");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
