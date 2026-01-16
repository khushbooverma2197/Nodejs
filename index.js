
import express from "express";
import fs from "fs/promises";

const app = express();
const PORT = 3000;
const DB_FILE = "./db.json";

app.use(express.json());

// GET /students
app.get("/students", async (req, res) => {
  try {
    const data = await fs.readFile(DB_FILE, "utf-8");
    const students = JSON.parse(data);
    res.status(200).json(students);
  } catch (err) {
    res.status(500).json({ message: "Failed to read students data." });
  }
});

// POST /students
app.post("/students", async (req, res) => {
  try {
    const { name, course, year } = req.body;
    if (!name || !course || !year) {
      return res.status(400).json({ message: "Missing required fields." });
    }
    const data = await fs.readFile(DB_FILE, "utf-8");
    const students = JSON.parse(data);
    const newId = students.length > 0 ? students[students.length - 1].id + 1 : 1;
    const newStudent = { id: newId, name, course, year };
    students.push(newStudent);
    await fs.writeFile(DB_FILE, JSON.stringify(students, null, 2));
    res.status(201).json({ message: "Student added successfully.", student: newStudent });
  } catch (err) {
    res.status(500).json({ message: "Failed to add student." });
  }
});

// PUT /students
app.put("/students", async (req, res) => {
  try {
    const { id, name, course, year } = req.body;
    if (!id) {
      return res.status(400).json({ message: "Student id is required." });
    }
    const data = await fs.readFile(DB_FILE, "utf-8");
    const students = JSON.parse(data);
    const idx = students.findIndex((s) => s.id === id);
    if (idx === -1) {
      return res.status(404).json({ message: "Student not found." });
    }
    if (name) students[idx].name = name;
    if (course) students[idx].course = course;
    if (year) students[idx].year = year;
    await fs.writeFile(DB_FILE, JSON.stringify(students, null, 2));
    res.status(200).json({ message: "Student updated successfully.", student: students[idx] });
  } catch (err) {
    res.status(500).json({ message: "Failed to update student." });
  }
});

// DELETE /students/:id
app.delete("/students/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = await fs.readFile(DB_FILE, "utf-8");
    let students = JSON.parse(data);
    const idx = students.findIndex((s) => s.id === id);
    if (idx === -1) {
      return res.status(404).json({ message: "Student not found." });
    }
    const deleted = students.splice(idx, 1);
    await fs.writeFile(DB_FILE, JSON.stringify(students, null, 2));
    res.status(200).json({ message: "Student deleted successfully.", student: deleted[0] });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete student." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
