const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readDB, writeDB } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'taskflow_super_secret_key_change_me';

app.use(cors());
app.use(bodyParser.json());

// ---- Seed demo user with a real bcrypt hash on first boot ----
function ensureSeed() {
  const db = readDB();
  const demo = db.users.find(u => u.email === 'demo@taskflow.com');
  if (demo && !demo.password.startsWith('$2a$') || (demo && demo.password.includes('PLACEHOLDER'))) {
    demo.password = bcrypt.hashSync('demo1234', 10);
    writeDB(db);
  }
}
ensureSeed();

// ---- Auth middleware ----
function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ message: 'No token provided' });
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// ---- AUTH ROUTES ----

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  const db = readDB();
  const exists = db.users.find(u => u.email === email);
  if (exists) return res.status(400).json({ message: 'Email already registered' });

  const hashed = bcrypt.hashSync(password, 10);
  const newUser = { id: 'u' + Date.now(), name, email, password: hashed };
  db.users.push(newUser);
  writeDB(db);

  const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email } });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) return res.status(400).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// ---- TASK ROUTES (protected) ----

// Get all tasks for logged-in user
app.get('/api/tasks', authMiddleware, (req, res) => {
  const db = readDB();
  const myTasks = db.tasks.filter(t => t.userId === req.userId);
  res.json(myTasks);
});

// Create a task
app.post('/api/tasks', authMiddleware, (req, res) => {
  const { title, description, status } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required' });

  const db = readDB();
  const newTask = {
    id: 't' + Date.now(),
    userId: req.userId,
    title,
    description: description || '',
    status: status || 'pending',
    createdAt: new Date().toISOString()
  };
  db.tasks.push(newTask);
  writeDB(db);
  res.status(201).json(newTask);
});

// Update a task
app.put('/api/tasks/:id', authMiddleware, (req, res) => {
  const db = readDB();
  const task = db.tasks.find(t => t.id === req.params.id && t.userId === req.userId);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const { title, description, status } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;

  writeDB(db);
  res.json(task);
});

// Delete a task
app.delete('/api/tasks/:id', authMiddleware, (req, res) => {
  const db = readDB();
  const index = db.tasks.findIndex(t => t.id === req.params.id && t.userId === req.userId);
  if (index === -1) return res.status(404).json({ message: 'Task not found' });

  db.tasks.splice(index, 1);
  writeDB(db);
  res.json({ message: 'Task deleted' });
});

app.get('/', (req, res) => {
  res.send('TaskFlow API is running');
});

app.listen(PORT, () => {
  console.log(`TaskFlow backend running on http://localhost:${PORT}`);
});
