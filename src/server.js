require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/auth.routes");
const taskRoutes = require("./routes/task.routes");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Handle text/plain as JSON
app.use((req, res, next) => {
  if (req.is("text/plain")) {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        req.body = JSON.parse(data);
      } catch (e) {
        req.body = {};
      }
      next();
    });
  } else {
    next();
  }
});

// Debug middleware - log all requests
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  console.log("Headers:", req.headers);
  console.log("Body:", req.body);
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/", (req, res) => {
  res.send("Task Manager API Running...");
});

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`✅ Server running on http://127.0.0.1:${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EACCES") {
    console.error(`❌ Permission denied on port ${PORT}. Try a different port: PORT=3000 node src/server.js`);
  } else if (err.code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} is already in use. Try: PORT=3000 node src/server.js`);
  } else {
    console.error("❌ Server error:", err.message);
  }
  process.exit(1);
});

// Handle unhandled errors
process.on("unhandledRejection", (err) => {
  console.error("⚠️  Unhandled Rejection:", err);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("⚠️  Uncaught Exception:", err);
  process.exit(1);
});

process.on("SIGTERM", () => {
  console.log("📴 SIGTERM received, closing server...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});
