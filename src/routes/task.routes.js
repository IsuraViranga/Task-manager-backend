const express = require("express");
const { auth, isAdmin } = require("../middleware/authMiddleware");
const taskLimiter = require("../middleware/taskLimiter");
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getAllUsers,
  getUserTasksByAdmin,
  adminDeleteUserTask
} = require("../controllers/task.controller");

const router = express.Router();

// ✅ USER ROUTES
router.post("/", auth, taskLimiter, createTask);
router.get("/", auth, getTasks);
router.put("/:id", auth, updateTask);
router.delete("/:id", auth, deleteTask);

// ✅ ADMIN ROUTES
router.get("/admin/users", auth, isAdmin, getAllUsers);
router.get("/admin/users/:userId/tasks", auth, isAdmin, getUserTasksByAdmin);
router.delete("/admin/tasks/:id", auth, isAdmin, adminDeleteUserTask);

module.exports = router;
