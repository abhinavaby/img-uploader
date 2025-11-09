const galleryGrid = document.getElementById('galleryGrid');
const emptyGallery = document.getElementById('emptyGallery');
const navImage = document.getElementById('navImage');
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const modalClose = document.getElementById('modalClose');
const modalPrev = document.getElementById('modalPrev');
const modalNext = document.getElementById('modalNext');

let currentImages = [];
let currentImageIndex = 0;

// API base URL
const API_BASE_URL = window.location.origin;

// Load and display images from server
async function loadGallery() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/images`);
        if (!response.ok) {
            throw new Error('Failed to fetch images');
        }
        
        const images = await response.json();
        currentImages = images.reverse(); // Store reversed for modal navigation
        
        if (images.length === 0) {
            galleryGrid.style.display = 'none';
            emptyGallery.style.display = 'block';
            return;
        }

        galleryGrid.style.display = 'grid';
        emptyGallery.style.display = 'none';
        galleryGrid.innerHTML = '';

        // Display images in reverse order (newest first)
        currentImages.forEach((imageData, index) => {
            const galleryItem = createGalleryItem(imageData, index);
            galleryItem.style.setProperty('--index', index);
            galleryGrid.appendChild(galleryItem);
        });

        // Display the most recent image in nav
        if (images.length > 0) {
            displayNavImage(images[0].url);
        }
    } catch (error) {
        console.error('Error loading gallery:', error);
        galleryGrid.style.display = 'none';
        emptyGallery.style.display = 'block';
        emptyGallery.querySelector('p').textContent = 'Failed to load gallery. Please refresh the page.';
    }
}

// Create a gallery item element
function createGalleryItem(imageData, index) {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.dataset.id = imageData.id;
    item.style.cursor = 'pointer';

    const img = document.createElement('img');
    // Use full URL if relative
    const imageUrl = imageData.url.startsWith('http') ? imageData.url : `${API_BASE_URL}${imageData.url}`;
    img.src = imageUrl;
    img.alt = 'Gallery image';
    img.loading = 'lazy';

    // Click to view image in modal
    item.onclick = (e) => {
        // Don't open modal if delete button was clicked
        if (e.target.classList.contains('delete-btn') || e.target.closest('.delete-btn')) {
            return;
        }
        openModal(index);
    };

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '🗑️';
    deleteBtn.setAttribute('aria-label', 'Delete image');
    deleteBtn.setAttribute('title', 'Delete image');
    deleteBtn.onclick = (e) => {
        e.stopPropagation();
        deleteImage(imageData.id);
    };

    item.appendChild(img);
    item.appendChild(deleteBtn);

    return item;
}

// Delete an image from the server
async function deleteImage(imageId) {
    if (!confirm('Are you sure you want to delete this image?')) {
        return;
    }

    // Close modal if open
    if (imageModal.style.display === 'flex') {
        closeModal();
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/images/${imageId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete image');
        }

        // Reload gallery
        await loadGallery();
        
        // Update nav image
        const images = currentImages;
        if (images.length === 0) {
            const placeholderText = navImage.querySelector('.placeholder-text');
            const img = navImage.querySelector('img');
            if (img) {
                img.remove();
            }
            if (placeholderText) {
                placeholderText.style.display = 'block';
            }
            navImage.classList.remove('has-image');
        } else if (images.length > 0) {
            // Show the most recent remaining image
            displayNavImage(images[0].url);
        }
    } catch (error) {
        console.error('Delete error:', error);
        alert('Failed to delete image. Please try again.');
    }
}

// Display image in navigation bar
function displayNavImage(imageUrl) {
    const placeholderText = navImage.querySelector('.placeholder-text');
    if (placeholderText) {
        placeholderText.style.display = 'none';
    }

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

// Open modal with image
function openModal(index) {
    currentImageIndex = index;
    const imageUrl = currentImages[index].url;
    const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
    modalImage.src = fullUrl;
    imageModal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    
    // Update navigation buttons visibility
    updateModalNav();
}

// Close modal
function closeModal() {
    imageModal.style.display = 'none';
    document.body.style.overflow = 'auto'; // Restore scrolling
}

// Navigate to previous image
function showPreviousImage() {
    if (currentImageIndex > 0) {
        currentImageIndex--;
        const imageUrl = currentImages[currentImageIndex].url;
        const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
        modalImage.src = fullUrl;
        updateModalNav();
    }
}

// Navigate to next image
function showNextImage() {
    if (currentImageIndex < currentImages.length - 1) {
        currentImageIndex++;
        const imageUrl = currentImages[currentImageIndex].url;
        const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
        modalImage.src = fullUrl;
        updateModalNav();
    }
}

// Update modal navigation buttons visibility
function updateModalNav() {
    modalPrev.style.display = currentImageIndex > 0 ? 'flex' : 'none';
    modalNext.style.display = currentImageIndex < currentImages.length - 1 ? 'flex' : 'none';
}

// Event listeners for modal
modalClose.onclick = closeModal;
modalPrev.onclick = showPreviousImage;
modalNext.onclick = showNextImage;

// Close modal when clicking outside the image
imageModal.onclick = function(e) {
    if (e.target === imageModal) {
        closeModal();
    }
};

// Keyboard navigation
document.addEventListener('keydown', function(e) {
    if (imageModal.style.display === 'flex') {
        if (e.key === 'Escape') {
            closeModal();
        } else if (e.key === 'ArrowLeft') {
            showPreviousImage();
        } else if (e.key === 'ArrowRight') {
            showNextImage();
        }
    }
});

// Load gallery when page loads
loadGallery();
