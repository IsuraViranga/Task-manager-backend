const prisma = require("../utils/prisma");


// ✅ CREATE TASK
exports.createTask = async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null,
        userId: req.user.id,
      },
    });

    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Task creation failed" });
  }
};


// ✅ GET USER TASKS
exports.getTasks = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Fetching tasks failed" });
  }
};


// ✅ UPDATE TASK
exports.updateTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const { title, description, dueDate, completed } = req.body;

    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task || task.userId !== req.user.id) {
      return res.status(403).json({ error: "Not allowed" });
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        completed,
      },
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
};


// ✅ DELETE TASK (User own | Admin any)
exports.deleteTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    if (task.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    await prisma.task.delete({
      where: { id: taskId },
    });

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
};

// ✅ ADMIN DELETE ANY USER TASK (TRY/CATCH ADDED)
exports.adminDeleteUserTask = async (req, res) => {
  try {
    const id = Number(req.params.id);

    await prisma.task.delete({
      where: { id },
    });

    res.json({ message: "Admin deleted task" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Admin delete failed" });
  }
};

// ✅ ADMIN GET ALL USERS (TRY/CATCH ADDED)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fetching users failed" });
  }
};

// ✅ ADMIN GET SPECIFIC USER TASKS (TRY/CATCH ADDED)
exports.getUserTasksByAdmin = async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    const tasks = await prisma.task.findMany({
      where: { userId },
    });

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fetching user tasks failed" });
  }
};