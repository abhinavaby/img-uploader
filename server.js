const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create images directory if it doesn't exist
const imagesDir = path.join(__dirname, 'uploads', 'images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, imagesDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: function (req, file, cb) {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// JSON file to store image metadata
const imagesDataFile = path.join(__dirname, 'images-data.json');

// Helper function to read images data
function readImagesData() {
    try {
        if (fs.existsSync(imagesDataFile)) {
            const data = fs.readFileSync(imagesDataFile, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error reading images data:', error);
    }
    return [];
}

// Helper function to write images data
function writeImagesData(data) {
    try {
        fs.writeFileSync(imagesDataFile, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing images data:', error);
        return false;
    }
}

// Serve uploaded images
app.use('/uploads', express.static(uploadsDir));

// API Routes

// Get all images
app.get('/api/images', (req, res) => {
    try {
        const images = readImagesData();
        res.json(images);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch images' });
    }
});

// Upload an image
app.post('/api/upload', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const imageData = {
            id: Date.now(),
            filename: req.file.filename,
            originalName: req.file.originalname,
            url: `/uploads/images/${req.file.filename}`,
            timestamp: new Date().toISOString(),
            size: req.file.size
        };

        const images = readImagesData();
        images.push(imageData);
        writeImagesData(images);

        res.json({
            success: true,
            image: imageData
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to upload image' });
    }
});

// Delete an image
app.delete('/api/images/:id', (req, res) => {
    try {
        const imageId = parseInt(req.params.id);
        const images = readImagesData();
        const imageIndex = images.findIndex(img => img.id === imageId);

        if (imageIndex === -1) {
            return res.status(404).json({ error: 'Image not found' });
        }

        const image = images[imageIndex];
        const imagePath = path.join(imagesDir, image.filename);

        // Delete the file
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        // Remove from data
        images.splice(imageIndex, 1);
        writeImagesData(images);

        res.json({ success: true, message: 'Image deleted successfully' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete image' });
    }
});

// Serve the frontend - root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve other HTML files
app.get('*.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', req.path));
});

// Serve other static files (CSS, JS, etc.)
app.get('*', (req, res, next) => {
    const filePath = path.join(__dirname, 'public', req.path);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.sendFile(filePath);
    } else {
        res.status(404).send('File not found');
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Upload directory: ${imagesDir}`);
});

