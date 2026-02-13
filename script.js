// Accessibility Features Logic

document.addEventListener('DOMContentLoaded', () => {
    // Check for saved preferences
    const savedContrast = localStorage.getItem('contrast');
    const savedFont = localStorage.getItem('fontMode');
    const savedFontSize = localStorage.getItem('fontSize');

    if (savedContrast === 'high') {
        document.body.classList.add('high-contrast');
    }
    if (savedFont === 'dyslexic') {
        document.body.classList.add('dyslexic-font');
    }
    if (savedFontSize) {
        document.documentElement.style.fontSize = savedFontSize;
    }

    // Toggle High Contrast
    const contrastBtn = document.getElementById('toggle-contrast');
    if (contrastBtn) {
        contrastBtn.addEventListener('click', () => {
            document.body.classList.toggle('high-contrast');
            const isHighContrast = document.body.classList.contains('high-contrast');
            localStorage.setItem('contrast', isHighContrast ? 'high' : 'normal');
        });
    }

    // Toggle Dyslexic Font
    const fontBtn = document.getElementById('toggle-dyslexic');
    if(fontBtn) {
        fontBtn.addEventListener('click', () => {
            document.body.classList.toggle('dyslexic-font');
            const isDyslexic = document.body.classList.contains('dyslexic-font');
            localStorage.setItem('fontMode', isDyslexic ? 'dyslexic' : 'normal');
        });
    }

    // Font Size Adjuster
    const increaseFontBtn = document.getElementById('increase-font');
    const decreaseFontBtn = document.getElementById('decrease-font');
    let currentFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);

    if(increaseFontBtn) {
        increaseFontBtn.addEventListener('click', () => {
            if (currentFontSize < 24) { // Max size limit
                currentFontSize += 2;
                document.documentElement.style.fontSize = `${currentFontSize}px`;
                localStorage.setItem('fontSize', `${currentFontSize}px`);
            }
        });
    }

    if(decreaseFontBtn) {
        decreaseFontBtn.addEventListener('click', () => {
            if (currentFontSize > 12) { // Min size limit
                currentFontSize -= 2;
                document.documentElement.style.fontSize = `${currentFontSize}px`;
                localStorage.setItem('fontSize', `${currentFontSize}px`);
            }
        });
    }
});

/* Mobile Menu Toggle */
function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');
    const menuBtn = document.querySelector('.mobile-menu-btn i');
    
    if (navLinks) {
        navLinks.classList.toggle('active');
        if (navLinks.classList.contains('active')) {
            menuBtn.classList.remove('fa-bars');
            menuBtn.classList.add('fa-times');
        } else {
            menuBtn.classList.remove('fa-times');
            menuBtn.classList.add('fa-bars');
        }
    }
}


/* Enhanced Menu Toggle for Sidebar */
const originalToggle = toggleMenu;
toggleMenu = function() {
    const navLinks = document.querySelector('.nav-links');
    const sidebar = document.querySelector('.sidebar');
    const menuBtn = document.querySelector('.mobile-menu-btn i');
    const body = document.body;

    // Toggle Nav Links (Main Site)
    if (navLinks) {
        navLinks.classList.toggle('active');
        if (navLinks.classList.contains('active')) {
            if(menuBtn) { menuBtn.classList.remove('fa-bars'); menuBtn.classList.add('fa-times'); }
            body.style.overflow = 'hidden';
        } else {
            if(menuBtn) { menuBtn.classList.remove('fa-times'); menuBtn.classList.add('fa-bars'); }
            body.style.overflow = '';
        }
    }

    // Toggle Sidebar (Dashboard)
    if (sidebar) {
        sidebar.classList.toggle('active');
        if (sidebar.classList.contains('active')) {
            if(menuBtn) { menuBtn.classList.remove('fa-bars'); menuBtn.classList.add('fa-times'); }
            // Overlay
            let ol = document.getElementById('sidebar-overlay');
            if(!ol) {
                ol = document.createElement('div');
                ol.id = 'sidebar-overlay';
                ol.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99;opacity:0;transition:opacity 0.3s;';
                document.body.appendChild(ol);
                ol.onclick = toggleMenu;
                setTimeout(() => ol.style.opacity = 1, 10);
            }
        } else {
            if(menuBtn) { menuBtn.classList.remove('fa-times'); menuBtn.classList.add('fa-bars'); }
            const ol = document.getElementById('sidebar-overlay');
            if(ol) {
                ol.style.opacity = 0;
                setTimeout(() => ol.remove(), 300);
            }
        }
    }
};

