// warezo.js - Fixed & debug-friendly version for Warezo

document.addEventListener('DOMContentLoaded', function() {
    try {
        initWarezoApp();
    } catch (err) {
        console.error('initWarezoApp failed:', err);
    }
});

function initWarezoApp() {
    // Basic guard: is bootstrap available?
    if (typeof bootstrap === 'undefined') {
        console.error('Bootstrap JS is not loaded. Make sure bootstrap.bundle.min.js is included BEFORE this script.');
        return;
    }

    // Application state (kept local)
    const appState = {
        currentUser: null,
        cartItems: [],
        isLoggedIn: false
    };

    try {
        initNavigation();
        initUserDropdown(); // fixed dropdown init
        initSmoothScrolling();
        initStatsAnimation();
        initFeatureCards();
        initCTASection();
        initFooter();
        initPerformanceMonitoring();
    } catch (err) {
        console.error('Error during component initialization:', err);
    }
}

// Navigation functionality
function initNavigation() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!navbar) return;

    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.backgroundColor = '';
            navbar.style.boxShadow = '';
            navbar.style.backdropFilter = '';
        }
    });

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            const navbarCollapse = document.querySelector('.navbar-collapse');
            if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                const bsCollapse = new bootstrap.Collapse(navbarCollapse);
                bsCollapse.hide();
            }
        });
    });
}

// ✅ Fixed and debug-friendly dropdown init
function initUserDropdown() {
    const dropdownToggle = document.querySelector('.dropdown-toggle');

    if (!dropdownToggle) {
        console.warn('No .dropdown-toggle element found.');
        return;
    }

    try {
        // Initialize bootstrap dropdown instance (this works for click/touch)
        const bsDropdown = new bootstrap.Dropdown(dropdownToggle);

        // Safety: ensure data-bs-toggle exists (HTML should already have it)
        if (!dropdownToggle.getAttribute('data-bs-toggle')) {
            dropdownToggle.setAttribute('data-bs-toggle', 'dropdown');
        }

        // Add a fallback click handler (harmless if bootstrap handles it)
        dropdownToggle.addEventListener('click', function(e) {
            // Let bootstrap handle normal toggling; this handler logs for debugging
            console.log('Dropdown toggle clicked (touch/click).');
        });

        // dropdown items: loading + navigate
        const dropdownItems = document.querySelectorAll('.dropdown-item');
        dropdownItems.forEach(item => {
            item.addEventListener('click', function(e) {
                // if href is '#' or missing, prevent navigation
                const href = this.getAttribute('href') || '#';
                if (href === '#' || href.trim() === '') {
                    e.preventDefault();
                    console.log('Dropdown item has no navigation target:', this);
                    return;
                }

                // Visual loading state
                this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
                // Small delay to show spinner then navigate
                setTimeout(() => {
                    window.location.href = href;
                }, 500);
            });
        });

        console.log('Bootstrap dropdown initialized successfully.');
    } catch (err) {
        console.error('Error initializing dropdown:', err);
    }
}

// Smooth scrolling for anchor links
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return; // do nothing

            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;

            e.preventDefault();
            const offsetTop = targetElement.offsetTop - 80;
            window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        });
    });
}

// Animated stats counter (unchanged)
function initStatsAnimation() {
    const statCards = document.querySelectorAll('.stat-card');
    if (!statCards.length) return;

    const observerOptions = { threshold: 0.5, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateStatCard(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    statCards.forEach(card => observer.observe(card));
}

function animateStatCard(card) {
    const statNumber = card.querySelector('.stat-number');
    if (!statNumber) return;
    const originalText = statNumber.textContent;

    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';

    setTimeout(() => {
        card.style.transition = 'all 0.6s ease-out';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
    }, 100);

    if (originalText.includes('%') || !isNaN(parseInt(originalText))) {
        animateNumber(statNumber, originalText);
    }
}

function animateNumber(element, targetValue) {
    const isPercentage = targetValue.includes('%');
    const numericValue = parseInt(targetValue);
    if (isNaN(numericValue)) return;

    let current = 0;
    const increment = numericValue / 50;
    const duration = 1500;
    const timer = setInterval(() => {
        current += increment;
        if (current >= numericValue) {
            current = numericValue;
            clearInterval(timer);
        }
        element.textContent = isPercentage ?
            Math.floor(current) + '%' :
            Math.floor(current) + (targetValue.includes('+') ? '+' : '');
    }, duration / 50);
}

// Feature cards interaction
function initFeatureCards() {
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
            this.style.transition = 'all 0.3s ease';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => this.style.transform = 'scale(1)', 150);
        });
    });
}

// CTA section enhancement (fixed a small innerHTML bug)
function initCTASection() {
    const ctaButtons = document.querySelectorAll('.cta .btn');
    ctaButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05)';
            this.style.transition = 'all 0.3s ease';
        });
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const href = this.getAttribute('href') || '#';
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            this.disabled = true;
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-check"></i> Success!';
                this.style.backgroundColor = '#28a745';
                setTimeout(() => {
                    this.innerHTML = originalText;
                    this.disabled = false;
                    this.style.backgroundColor = '';
                    if (href !== '#') window.location.href = href;
                }, 1000);
            }, 1500);
        });
    });
}

// Footer functionality
function initFooter() {
    const footerLinks = document.querySelectorAll('footer a');
    footerLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            this.style.color = '#3498db';
            setTimeout(() => this.style.color = '', 300);
            console.log('Footer link clicked:', this.getAttribute('href'));
        });
    });
}

// Performance monitoring and error handling
function initPerformanceMonitoring() {
    window.addEventListener('load', function() {
        try {
            const timing = performance.timing;
            const loadTime = timing.loadEventEnd - timing.navigationStart;
            console.log(`Page loaded in ${loadTime}ms`);
        } catch (err) {
            console.warn('Performance timing not available yet.', err);
        }
    });

    window.addEventListener('error', function(e) {
        console.error('Application error:', e.error || e.message || e);
    });

    window.addEventListener('unhandledrejection', function(e) {
        console.error('Unhandled promise rejection:', e.reason);
        e.preventDefault();
    });
}

// Utilities (unchanged)
const warezoUtils = {
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    storage: {
        set: function(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.error('Local storage error:', e); }
        },
        get: function(key) {
            try { return JSON.parse(localStorage.getItem(key)); } catch (e) { console.error('Local storage error:', e); return null; }
        },
        remove: function(key) { try { localStorage.removeItem(key); } catch (e) { console.error('Local storage error:', e); } }
    },
    formatCurrency: function(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
    },
    api: {
        async call(endpoint, data = {}) {
            return new Promise((resolve) => setTimeout(() => resolve({ success: true, data: {} }), 1000));
        }
    }
};

// Export for global access
window.warezoApp = { init: initWarezoApp, utils: warezoUtils };
