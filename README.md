# Omega Optimists - Shared Image Gallery

A beautiful black and violet themed image gallery application where all users can upload and view images together.

## Features

- 🖼️ **Shared Gallery**: All users see the same images
- 📤 **Image Upload**: Drag & drop or click to upload
- 🗑️ **Delete Images**: Remove images from the gallery
- 🔍 **Full-Screen View**: Click images to view in modal
- 📱 **Responsive Design**: Works on PC and mobile devices
- ✨ **Smooth Animations**: Beautiful transitions and effects
- 🎨 **Black & Violet Theme**: Modern, elegant design

## Installation

1. **Install Node.js** (if not already installed)
   - Download from [nodejs.org](https://nodejs.org/)

2. **Install Dependencies**
   ```bash
   npm install
   ```

## Running the Server

1. **Start the server**
   ```bash
   npm start
   ```

2. **Open your browser**
   - Navigate to `http://localhost:3000`
   - The gallery will be accessible to all users on the same network

## Development Mode

For development with auto-restart:
```bash
npm run dev
```
(Requires `nodemon` - install with `npm install -g nodemon`)

## Project Structure

```
courser/
├── server.js          # Express server with API endpoints
├── package.json       # Dependencies and scripts
├── public/            # Frontend files
│   ├── index.html     # Upload page
│   ├── gallery.html   # Gallery page
│   ├── styles.css     # Styling
│   ├── script.js      # Upload functionality
│   └── gallery.js     # Gallery functionality
├── uploads/           # Uploaded images (created automatically)
│   └── images/        # Image files stored here
└── images-data.json   # Image metadata (created automatically)
```

## API Endpoints

- `GET /api/images` - Get all images
- `POST /api/upload` - Upload a new image
- `DELETE /api/images/:id` - Delete an image

## Configuration

- **Port**: Default is 3000. Set `PORT` environment variable to change.
- **File Size Limit**: 10MB per image
- **Allowed Formats**: JPEG, JPG, PNG, GIF, WEBP

## Deployment

### For Production:

1. **Install dependencies on server**
   ```bash
   npm install --production
   ```

2. **Use a process manager** (recommended):
   - PM2: `npm install -g pm2 && pm2 start server.js`
   - Forever: `npm install -g forever && forever start server.js`

3. **Set up reverse proxy** (optional):
   - Use Nginx or Apache to serve on port 80/443

4. **Environment Variables**:
   - `PORT`: Server port (default: 3000)

## Notes

- Images are stored in the `uploads/images/` directory
- Image metadata is stored in `images-data.json`
- All users accessing the same server will see the same gallery
- Make sure the `uploads/` directory has write permissions

## Troubleshooting

- **Port already in use**: Change the PORT in server.js or set environment variable
- **Upload fails**: Check that `uploads/images/` directory exists and has write permissions
- **Images not showing**: Verify the server is running and check browser console for errors

