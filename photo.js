(function() {
    console.log("Photo Viewer Script: Initializing...");

    function initGallery() {
        const modal = document.createElement('div');
        modal.id = 'js-photo-viewer';
        
        modal.style.cssText = `
            display: none;
            position: fixed;
            z-index: 99999;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.95);
            justify-content: center;
            align-items: center;
            cursor: zoom-out;
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
        `;

        const modalImg = document.createElement('img');
        modalImg.style.cssText = `
            max-width: 90%;
            max-height: 90%;
            border: 5px solid white;
            box-shadow: 0 0 30px rgba(255, 255, 255, 0.4);
            cursor: default;
            transform: scale(0.9);
            transition: transform 0.3s ease-in-out;
        `;

        modal.appendChild(modalImg);
        document.body.appendChild(modal);

        function openModal(imgSrc) {
            modalImg.src = imgSrc;
            modal.style.display = 'flex';
            setTimeout(() => {
                modal.style.opacity = '1';
                modalImg.style.transform = 'scale(1)';
            }, 10);
        }

        function closeModal() {
            modal.style.opacity = '0';
            modalImg.style.transform = 'scale(0.9)';
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        }
        const tableImages = document.querySelectorAll('.td-photo img');
        
        if (tableImages.length === 0) {
            console.error("Photo Viewer Script: No images found in '.characters-table td.td-photo'. Check your HTML classes.");
            return;
        }

        tableImages.forEach(img => {
            img.addEventListener('click', function(event) {
                console.log("Image clicked:", this.src);
                event.stopPropagation(); 
                openModal(this.src);
            });
        });

        modal.addEventListener('click', function() {
            closeModal();
        });
        
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && modal.style.display === 'flex') {
                closeModal();
            }
        });

        console.log(`Photo Viewer Script: Active. Found ${tableImages.length} images.`);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGallery);
    } else {
        initGallery();
    }

})();