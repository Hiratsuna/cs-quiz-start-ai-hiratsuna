// Main application script with complete error handling and state management

// Application configuration
const APP_CONFIG = {
    dataFile: 'data/data.json',
    progressKey: 'completedSections',
    defaultSection: 'billing',
    passPercentage: 70,
    fetchRetries: 3,
    fetchRetryDelay: 1000
};

// Application state
const appState = {
    data: null,
    completedSections: new Set(),
    initialized: false,
    activeSection: 'billing'
};

// Utility: Sanitize HTML
function sanitizeHTML(html) {
    if (!html || typeof html !== 'string') return '';
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.innerHTML;
}

// Utility: Validate lesson data
function validateLessonData(lessons) {
    if (!lessons || typeof lessons !== 'object') {
        console.error('Lessons data must be an object');
        return false;
    }
    return Object.entries(lessons).every(([key, lesson]) => {
        if (!lesson || typeof lesson !== 'object') {
            console.warn(`Invalid lesson structure for key: ${key}`);
            return false;
        }
        if (!lesson.title) {
            console.warn(`Lesson ${key} missing title`);
            return false;
        }
        return true;
    });
}

// Fetch with retry logic
async function fetchWithRetry(url, retries = APP_CONFIG.fetchRetries) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response;
        } catch (error) {
            console.warn(`Fetch attempt ${i + 1} failed:`, error);
            if (i < retries - 1) {
                await new Promise(resolve => 
                    setTimeout(resolve, APP_CONFIG.fetchRetryDelay * (i + 1))
                );
            } else {
                throw error;
            }
        }
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('Initializing application...');
        
        // Register Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('service-worker.js')
                .then(reg => console.log('Service Worker registered'))
                .catch(err => console.warn('Service Worker registration failed:', err));
        }
        
        // Load progress
        loadProgress();
        
        // Load lesson data
        await loadLessonData();
        
        // Initialize all sections
        initializeAllSections();
        setupNavigation();
        initModal();
        setupStorageSync();
        setupExportButton();
        
        // Navigate to section
        const hash = window.location.hash || `#${APP_CONFIG.defaultSection}`;
        window.location.hash = hash;
        handleHashChange();
        
        appState.initialized = true;
        console.log('Application initialized successfully');
    } catch (error) {
        console.error('Error initializing app:', error);
        showError(`Failed to load training content: ${error.message}`);
    }
});

// Load lesson data with retry
async function loadLessonData() {
    try {
        const response = await fetchWithRetry(APP_CONFIG.dataFile);
        const data = await response.json();
        
        if (!validateLessonData(data.lessons)) {
            throw new Error('Invalid lesson data structure');
        }
        
        appState.data = data;
        window.lessons = data.lessons;
        
        console.log(`Loaded ${Object.keys(data.lessons).length} lessons`);
    } catch (error) {
        console.error('Error loading lesson data:', error);
        throw new Error('Could not load training materials');
    }
}

// Initialize all sections
function initializeAllSections() {
    if (!window.lessons) {
        console.error('Lessons not available');
        return;
    }

    Object.entries(window.lessons).forEach(([key, lesson]) => {
        try {
            // Render lesson summary
            renderLessonSummary(key, lesson);
            
            // Render flashcards
            const flashcardsElement = document.getElementById(`${key}Flashcards`);
            if (flashcardsElement && lesson.flashcards) {
                renderFlashcards(flashcardsElement, lesson.flashcards);
            }
            
            // Render quiz
            const quizElement = document.getElementById(`${key}Quiz`);
            if (quizElement && lesson.quiz) {
                renderQuiz(quizElement, lesson.quiz, key);
            }
            
            // Initialize simulation
            initSimulation(key);
        } catch (error) {
            console.error(`Error initializing section ${key}:`, error);
        }
    });
}

// Render lesson summary
function renderLessonSummary(key, lesson) {
    const contentElement = document.getElementById(`${key}Content`);
    if (!contentElement) return;
    
    try {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = lesson.content;
        
        const headings = Array.from(tempDiv.querySelectorAll('h2, h3'));
        const paragraphs = Array.from(tempDiv.querySelectorAll('p, ul, ol'));
        
        let summaryHTML = `<h2>${sanitizeHTML(lesson.title)}</h2>`;
        
        if (headings.length > 0) {
            summaryHTML += headings[0].outerHTML;
        }
        
        for (let i = 0; i < Math.min(3, paragraphs.length); i++) {
            summaryHTML += paragraphs[i].outerHTML;
        }
        
        summaryHTML += '<p class="read-more"><em>Click "View Full Lesson" to see the complete guide...</em></p>';
        
        contentElement.innerHTML = summaryHTML;
    } catch (error) {
        console.error(`Error rendering summary for ${key}:`, error);
        contentElement.innerHTML = '<p class="error-message">Error loading lesson summary.</p>';
    }
}

// Navigation setup
function setupNavigation() {
    window.addEventListener('hashchange', handleHashChange);
}

function handleHashChange() {
    const hash = window.location.hash.substring(1) || APP_CONFIG.defaultSection;
    
    if (window.lessons && !window.lessons[hash]) {
        console.warn(`Invalid section: ${hash}`);
        window.location.hash = `#${APP_CONFIG.defaultSection}`;
        return;
    }
    
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(hash);
    if (targetSection) {
        targetSection.classList.add('active');
        appState.activeSection = hash;
        window.scrollTo(0, 0);
    }
    
    updateProgress();
}

// Progress tracking
function updateProgress() {
    if (!window.lessons) return;

    const totalSections = Object.keys(window.lessons).length;
    const completed = appState.completedSections.size;
    const percentage = Math.round((completed / totalSections) * 100);
    
    const progressElement = document.getElementById('progress');
    if (progressElement) {
        progressElement.textContent = `${percentage}%`;
        progressElement.setAttribute('aria-label', `Progress: ${percentage}% complete`);
    }
}

function markSectionComplete(sectionKey) {
    if (!sectionKey || typeof sectionKey !== 'string') {
        console.warn('Invalid section key');
        return;
    }

    if (!appState.completedSections.has(sectionKey)) {
        appState.completedSections.add(sectionKey);
        saveProgress();
        updateProgress();
        showNotification(`${sectionKey} marked as complete!`);
    }
}

// Save progress
function saveProgress() {
    try {
        const progressData = JSON.stringify([...appState.completedSections]);
        localStorage.setItem(APP_CONFIG.progressKey, progressData);
    } catch (error) {
        console.error('Error saving progress:', error);
    }
}

// Load progress
function loadProgress() {
    try {
        const saved = localStorage.getItem(APP_CONFIG.progressKey);
        if (saved) {
            appState.completedSections = new Set(JSON.parse(saved));
        }
    } catch (error) {
        console.error('Error loading progress:', error);
        appState.completedSections = new Set();
    }
}

// Sync progress across tabs
function setupStorageSync() {
    window.addEventListener('storage', (e) => {
        if (e.key === APP_CONFIG.progressKey) {
            try {
                appState.completedSections = new Set(JSON.parse(e.newValue || '[]'));
                updateProgress();
            } catch (error) {
                console.error('Error syncing progress:', error);
            }
        }
    });
}

// Export progress
function exportProgress() {
    try {
        const progressData = {
            timestamp: new Date().toISOString(),
            completedSections: Array.from(appState.completedSections),
            flashcardState: getAllFlashcardState()
        };
        
        const dataStr = JSON.stringify(progressData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `training-progress-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        showNotification('Progress exported successfully');
    } catch (error) {
        console.error('Error exporting progress:', error);
        showNotification('Failed to export progress', 'error');
    }
}

// Get all flashcard state
function getAllFlashcardState() {
    const state = {};
    for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('flashcard_')) {
            state[key] = sessionStorage.getItem(key);
        }
    }
    return state;
}

// Setup export button
function setupExportButton() {
    const exportBtn = document.createElement('button');
    exportBtn.className = 'export-button';
    exportBtn.setAttribute('aria-label', 'Export your training progress');
    exportBtn.innerHTML = '📥 Export Progress';
    exportBtn.addEventListener('click', exportProgress);
    
    const header = document.querySelector('header');
    if (header) {
        header.appendChild(exportBtn);
    }
}

// Modal functionality
function initModal() {
    const modal = document.getElementById('lessonModal');
    if (!modal) {
        console.warn('Modal element not found');
        return;
    }

    const closeBtn = modal.querySelector('.close');
    const viewButtons = document.querySelectorAll('.view-lesson');

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            closeModal();
        });
    }

    viewButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const topic = e.target.getAttribute('data-topic');
            if (topic) {
                openLessonModal(topic);
            }
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
    });
}

function openLessonModal(topic) {
    if (!topic || typeof topic !== 'string') {
        console.error('Invalid topic');
        return;
    }

    const modal = document.getElementById('lessonModal');
    const modalBody = document.getElementById('modalBody');
    
    if (!modal || !modalBody) {
        console.error('Modal elements not found');
        return;
    }
    
    try {
        if (!window.lessons || !window.lessons[topic]) {
            throw new Error(`Lesson not found: ${topic}`);
        }
        
        const lesson = window.lessons[topic];
        
        const modalTitle = modal.querySelector('.modal-header h2');
        if (modalTitle) {
            modalTitle.textContent = sanitizeHTML(lesson.title);
        }
        
        modalBody.innerHTML = lesson.content;
        modal.style.display = 'block';
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-labelledby', 'modalTitle');
        
        // Set focus trap
        setModalFocusTrap(modal);
    } catch (error) {
        console.error('Error opening modal:', error);
        modalBody.innerHTML = `<p class="error-message">Error loading lesson: ${error.message}</p>`;
        modal.style.display = 'block';
    }
}

function closeModal() {
    const modal = document.getElementById('lessonModal');
    if (modal) {
        modal.style.display = 'none';
        modal.removeAttribute('aria-modal');
    }
}

// Modal focus trap
function setModalFocusTrap(modal) {
    const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    modal.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        }
    });
}

// Simulation initialization
function initSimulation(key) {
    if (!key || typeof key !== 'string') return;

    const btn = document.querySelector(`.start-simulation[data-topic="${key}"]`);
    if (btn) {
        btn.addEventListener('click', () => {
            const simulationContainer = document.getElementById(`${key}Simulation`);
            if (simulationContainer && typeof startSimulation === 'function') {
                startSimulation(key);
            } else {
                console.warn(`Simulation container or function not available for ${key}`);
            }
        });
    }
}

// Notifications
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.setAttribute('role', 'status');
    notification.setAttribute('aria-live', 'polite');
    notification.textContent = sanitizeHTML(message);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Error handling
function showError(message) {
    const main = document.querySelector('main');
    if (!main) {
        console.error(message);
        return;
    }

    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.setAttribute('role', 'alert');
    errorDiv.innerHTML = `
        <h2>⚠️ Error</h2>
        <p>${sanitizeHTML(message)}</p>
        <button onclick="location.reload()" aria-label="Reload page">Reload Page</button>
    `;
    
    main.insertBefore(errorDiv, main.firstChild);
}

// Load progress on init
loadProgress();