const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const previewContainer = document.getElementById('previewContainer');
const previewImage = document.getElementById('previewImage');
const navImage = document.getElementById('navImage');

// API base URL - adjust if your server is on a different port
const API_BASE_URL = window.location.origin;

// Handle file input change
fileInput.addEventListener('change', function(e) {
    handleFile(e.target.files[0]);
});

// Handle drag and drop
uploadArea.addEventListener('dragover', function(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', function(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', function(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        handleFile(file);
    } else {
        alert('Please upload a valid image file.');
    }
});

// Click on upload area to trigger file input
uploadArea.addEventListener('click', function() {
    fileInput.click();
});

// Handle file processing
function handleFile(file) {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
    }

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB.');
        return;
    }

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        previewContainer.style.display = 'block';
    };
    reader.readAsDataURL(file);

    // Upload to server
    uploadImageToServer(file);
}

// Upload image to server
async function uploadImageToServer(file) {
    const formData = new FormData();
    formData.append('image', file);

    try {
        // Show loading state
        const uploadButton = uploadArea.querySelector('.upload-button');
        const originalText = uploadButton ? uploadButton.textContent : '';
        if (uploadButton) {
            uploadButton.textContent = 'Uploading...';
            uploadButton.disabled = true;
        }

        const response = await fetch(`${API_BASE_URL}/api/upload`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Upload failed');
        }

        const result = await response.json();
        
        if (result.success) {
            // Display in navigation bar
            displayNavImage(result.image.url);
            
            // Show success message
            alert('Image uploaded successfully!');
            
            // Redirect to gallery after a short delay
            setTimeout(() => {
                window.location.href = 'gallery.html';
            }, 1000);
        } else {
            throw new Error(result.error || 'Upload failed');
        }

        // Reset button
        if (uploadButton) {
            uploadButton.textContent = originalText;
            uploadButton.disabled = false;
        }
    } catch (error) {
        console.error('Upload error:', error);
        alert('Failed to upload image. Please try again.');
        
        // Reset button
        const uploadButton = uploadArea.querySelector('.upload-button');
        if (uploadButton) {
            uploadButton.textContent = 'Choose File';
            uploadButton.disabled = false;
        }
    }
}

// Display image in navigation bar
function displayNavImage(imageUrl) {
    // Remove placeholder text
    const placeholderText = navImage.querySelector('.placeholder-text');
    if (placeholderText) {
        placeholderText.style.display = 'none';
    }

    // Create or update image element
    let img = navImage.querySelector('img');
    if (!img) {
        img = document.createElement('img');
        navImage.appendChild(img);
    }
    
    // Use full URL if relative
    img.src = imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
    img.alt = 'Uploaded image';
    navImage.classList.add('has-image');
}
