// Map utility functions for the invitation app
export const openMapModal = (lat, lng) => {
  // Create modal HTML
  const modal = document.createElement('div');
  modal.className = 'map-modal';
  modal.innerHTML = `
    <div class="map-content">
      <div class="map-header">
        <h3>Location on Map</h3>
        <button class="close-map">×</button>
      </div>
      <div class="map-body">
        <iframe
          class="map-iframe"
          src="https://maps.google.com/?q=${lat},${lng}&z=16&output=embed"
          allowfullscreen=""
          loading="lazy"
        ></iframe>
        <div class="coords-info">Latitude: ${lat}, Longitude: ${lng}</div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Show modal with animation
  requestAnimationFrame(() => {
    modal.classList.add('active');
  });

  // Handle close
  const closeModal = () => {
    modal.classList.remove('active');
    setTimeout(() => {
      if (modal.parentNode) {
        modal.parentNode.removeChild(modal);
      }
    }, 300);
  };

  modal.querySelector('.close-map').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', handleKeyDown);
    }
  };
  document.addEventListener('keydown', handleKeyDown);
};

export const initMapLinks = () => {
  // Use event delegation on the document to capture clicks for map links
  document.addEventListener('click', (e) => {
    if (e.target.closest('.map-link')) {
      e.preventDefault();
      const lat = window.invitation?.mapLink?.lat || 40.7128;
      const lng = window.invitation?.mapLink?.lng || -74.0060;
      openMapModal(lat, lng);
    }
  });
};
