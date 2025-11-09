const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const previewContainer = document.getElementById('previewContainer');
const previewImage = document.getElementById('previewImage');
const navImage = document.getElementById('navImage');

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

    const reader = new FileReader();

    reader.onload = function(e) {
        const imageUrl = e.target.result;
        
        // Save image to localStorage
        saveImageToGallery(imageUrl);
        
        // Display preview
        previewImage.src = imageUrl;
        previewContainer.style.display = 'block';
        
        // Display in navigation bar
        displayNavImage(imageUrl);
    };

    reader.onerror = function() {
        alert('Error reading the file. Please try again.');
    };

    reader.readAsDataURL(file);
}

// Save image to gallery (localStorage)
function saveImageToGallery(imageUrl) {
    let images = JSON.parse(localStorage.getItem('galleryImages') || '[]');
    const imageData = {
        id: Date.now(),
        url: imageUrl,
        timestamp: new Date().toISOString()
    };
    images.push(imageData);
    localStorage.setItem('galleryImages', JSON.stringify(images));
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
    
    img.src = imageUrl;
    img.alt = 'Uploaded image';
    navImage.classList.add('has-image');
}

