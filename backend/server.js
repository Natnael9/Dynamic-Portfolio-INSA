const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 10000;

// Middleware
app.use(cors());
app.use(express.json()); // Built-in middleware for parsing JSON

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// MongoDB Connection
const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/portfolio';
mongoose.connect(uri)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Failed to connect to MongoDB', err));

// Schemas & Models
const bioSchema = new mongoose.Schema({
  title: String,
  subtitle: String,
  description: String
});
const Bio = mongoose.model('Bio', bioSchema);

const experienceSchema = new mongoose.Schema({
  title: String,
  description: String
});
const Experience = mongoose.model('Experience', experienceSchema);

const projectSchema = new mongoose.Schema({
  title: String,
  description: String,
  url: String,
  website: String,
  img_url: String
});
const Project = mongoose.model('Project', projectSchema);

//  Login Endpoint
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    res.json({ success: true, token: 'admin_token' });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

// API Endpoints for Data Fetching
app.get('/api/data', async (req, res) => {
  try {
    const bio = await Bio.findOne() || {
      title: "Hi, I'm Natnael Ashenafi",
      subtitle: "Biomedical Engineering Student | Full-Stack Developer | AI Enthusiast",
      description: "I build technology that solves real-world problems at the intersection of software development, artificial intelligence, and healthcare innovation. I enjoy creating web applications, exploring machine learning, and designing biomedical solutions that make an impact. Through projects, internships, and continuous learning, I turn ideas into practical solutions."
    };
    const experiences = await Experience.find();
    const projects = await Project.find();

    res.json({ bio, experiences, projects });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});

// API Endpoints for Editing (Protected by simple token check from frontend in real life, 
// here we'll just implement the endpoints since it's a simple project)

// Update Bio
app.put('/api/bio', async (req, res) => {
  const { title, subtitle, description } = req.body;
  try {
    let bio = await Bio.findOne();
    if (bio) {
      bio.title = title;
      bio.subtitle = subtitle;
      bio.description = description;
      await bio.save();
    } else {
      bio = new Bio({ title, subtitle, description });
      await bio.save();
    }
    res.json(bio);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update bio' });
  }
});

// Experiences CRUD
app.post('/api/experiences', async (req, res) => {
  try {
    const newExp = new Experience(req.body);
    await newExp.save();
    res.json(newExp);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add experience' });
  }
});

app.put('/api/experiences/:id', async (req, res) => {
  try {
    const updated = await Experience.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update experience' });
  }
});

app.delete('/api/experiences/:id', async (req, res) => {
  try {
    await Experience.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete experience' });
  }
});

// Projects CRUD
app.post('/api/projects', async (req, res) => {
  try {
    const newProj = new Project(req.body);
    await newProj.save();
    res.json(newProj);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add project' });
  }
});

app.put('/api/projects/:id', async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update project' });
  }
});

app.delete('/api/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Fallback to index.html for unknown routes (useful for SPA but we have multi-page)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
