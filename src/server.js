const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const dataFile = path.join(__dirname, '../data/feedback_data.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public'))); // Serve static HTML files from the public directory

// Ensure data file exists
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify([]));
}

// POST endpoint to receive feedback
app.post('/api/feedback', (req, res) => {
    try {
        const { name, email, message } = req.body;
        
        if (!name || !email || !message) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const newFeedback = {
            id: Date.now(),
            date: new Date().toLocaleString(),
            name,
            email,
            message
        };

        const existingData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
        existingData.push(newFeedback);
        
        fs.writeFileSync(dataFile, JSON.stringify(existingData, null, 2));
        
        res.status(200).json({ message: "Feedback submitted successfully." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error saving feedback." });
    }
});

// GET endpoint to fetch all feedback data
app.get('/api/feedback', (req, res) => {
    try {
        const data = fs.readFileSync(dataFile, 'utf8');
        res.status(200).json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ message: "Failed to read feedback data." });
    }
});

// --- Content Management API ---
const contentFile = path.join(__dirname, '../data/content.json');

// Ensure content file exists
if (!fs.existsSync(contentFile)) {
    fs.writeFileSync(contentFile, JSON.stringify({}));
}

// GET endpoint to fetch content
app.get('/api/content', (req, res) => {
    try {
        const data = fs.readFileSync(contentFile, 'utf8');
        res.status(200).json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ message: "Failed to read content data." });
    }
});

// POST endpoint to update content
app.post('/api/content', (req, res) => {
    try {
        const newContent = req.body;
        fs.writeFileSync(contentFile, JSON.stringify(newContent, null, 2));
        res.status(200).json({ message: "Content updated successfully." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error saving content." });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Admin Backend Server running at http://localhost:${PORT}`);
    console.log(`Access the Admin Dashboard at http://localhost:${PORT}/admin.html`);
});
