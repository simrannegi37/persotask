/**
 * Entry point for the Task Manager API.
 *
 * A tiny Express server that exposes a REST API for tasks and stores them
 * in a JSON file (see store.js). CORS is enabled so the React dev server
 * (running on a different port) can talk to it.
 */
import express from "express";
import cors from "cors";
import tasksRouter from "./routes/tasks.js";
import { loadTasks } from "./store.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check — handy for confirming the server is up.
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Task Manager API is running." });
});

app.use("/api/tasks", tasksRouter);

// Fallback for unknown routes.
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Catch-all error handler so a thrown error returns JSON, not an HTML page.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

// Load saved tasks before we start accepting requests.
loadTasks().then(() => {
  app.listen(PORT, () => {
    console.log(`Task Manager API listening on http://localhost:${PORT}`);
  });
});
