const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
const TASKS_FILE = "tasks.json";

// Parse incoming JSON
app.use(bodyParser.json());
app.use(express.static("public"));

// Serve the main user interface
app.get("/", (req, res) => {
  fs.readFile("public/index.html", (err, data) => {
    res.setHeader("Content-Type", "text/html");
    res.setHeader("Cache-Control", "private, no-cache, no-store, must-revalidate");
    if (err) {
      res.status(500).send(err);
    } else {
      res.send(data);
    }
  });
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  fs.readFile(TASKS_FILE, (err, data) => {
    if (err) {
      res.status(500).send(JSON.stringify({ status: "error", error: err }));
    } else {
      res.status(200).send(JSON.stringify({ status: "ok", tasks: JSON.parse(data) }));
    }
  });
});

// Get a single task by ID
app.get("/api/tasks/:id", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  fs.readFile(TASKS_FILE, (err, data) => {
    if (err) {
      res.status(500).send(JSON.stringify({ status: "error", error: err }));
    } else {
      const tasks = JSON.parse(data);
      const task = tasks.find((item) => item.id == req.params.id);
      if (task) {
        res.status(200).send(JSON.stringify({ status: "ok", task: task }));
      } else {
        res.status(400).send(JSON.stringify({ status: "error", error: "Invalid ID." }));
      }
    }
  });
});

// Create a new task
app.post("/api/tasks", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  fs.readFile(TASKS_FILE, (err, data) => {
    if (err) {
      res.status(500).send(JSON.stringify({ status: "error", error: err }));
    } else {
      const tasks = JSON.parse(data);
      const newTask = {
        id: tasks.length > 0 ? tasks[tasks.length - 1].id + 1 : 1,
        name: req.body.name,
        description: req.body.description,
        priority: req.body.priority,
        assignedTo: req.body.assignedTo,
        assignedDate: req.body.assignedDate,
        deadlineDate: req.body.deadlineDate,
      };
      tasks.push(newTask);
      fs.writeFile(TASKS_FILE, JSON.stringify(tasks), (err) => {
        if (err) {
          res.status(500).send(JSON.stringify({ status: "error", error: err }));
        } else {
          res.status(200).send(JSON.stringify({ status: "ok", message: "Task created.", task: newTask }));
        }
      });
    }
  });
});

// Update a task
app.put("/api/tasks/:id", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  fs.readFile(TASKS_FILE, (err, data) => {
    if (err) {
      res.status(500).send(JSON.stringify({ status: "error", error: err }));
    } else {
      const tasks = JSON.parse(data);
      const index = tasks.findIndex((item) => item.id == req.params.id);
      if (index !== -1) {
        tasks[index] = {
          id: tasks[index].id,
          name: req.body.name,
          description: req.body.description,
          priority: req.body.priority,
          assignedTo: req.body.assignedTo,
          assignedDate: req.body.assignedDate,
          deadlineDate: req.body.deadlineDate,
        };
        fs.writeFile(TASKS_FILE, JSON.stringify(tasks), (err) => {
          if (err) {
            res.status(500).send(JSON.stringify({ status: "error", error: err }));
          } else {
            res.status(200).send(JSON.stringify({ status: "ok", message: "Task updated." }));
          }
        });
      } else {
        res.status(400).send(JSON.stringify({ status: "error", error: "Invalid ID." }));
      }
    }
  });
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  fs.readFile(TASKS_FILE, (err, data) => {
    if (err) {
      res.status(500).send(JSON.stringify({ status: "error", error: err }));
    } else {
      const tasks = JSON.parse(data);
      const newTasks = tasks.filter((item) => item.id != req.params.id);
      if (tasks.length === newTasks.length) {
        res.status(400).send(JSON.stringify({ status: "error", error: "Invalid ID." }));
      } else {
        fs.writeFile(TASKS_FILE, JSON.stringify(newTasks), (err) => {
          if (err) {
            res.status(500).send(JSON.stringify({ status: "error", error: err }));
          } else {
            res.status(200).send(JSON.stringify({ status: "ok", message: "Task deleted." }));
          }
        });
      }
    }
  });
});

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

