// Flashcard rendering and interaction logic with accessibility and touch support

// Utility: Sanitize HTML to prevent XSS
function sanitizeFlashcardContent(text) {
    if (!text || typeof text !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Flashcard state manager
const flashcardState = {
    containers: new Map(),
    
    save(containerId, cardIndex, isFlipped) {
        const key = `flashcard_${containerId}_${cardIndex}`;
        if (isFlipped) {
            sessionStorage.setItem(key, 'true');
        } else {
            sessionStorage.removeItem(key);
        }
    },
    
    load(containerId, cardIndex) {
        const key = `flashcard_${containerId}_${cardIndex}`;
        return sessionStorage.getItem(key) === 'true';
    },
    
    register(containerId, cardsContainer) {
        this.containers.set(containerId, cardsContainer);
    }
};

function renderFlashcards(container, flashcardsData) {
    if (!container) {
        console.error('No container provided for flashcards');
        return;
    }

    if (!flashcardsData || flashcardsData.length === 0) {
        container.innerHTML = '<p class="no-content">No flashcards available for this topic.</p>';
        return;
    }

    // Validate flashcard data
    const validCards = flashcardsData.filter(card => {
        if (!card || typeof card !== 'object') {
            console.warn('Invalid flashcard data:', card);
            return false;
        }
        if (!card.question || !card.answer) {
            console.warn('Flashcard missing question or answer:', card);
            return false;
        }
        return true;
    });

    if (validCards.length === 0) {
        container.innerHTML = '<p class="no-content">No valid flashcards available for this topic.</p>';
        return;
    }
    
    // Clear previous content
    container.innerHTML = '';
    const containerId = container.id;
    
    container.setAttribute('role', 'region');
    container.setAttribute('aria-label', `Flashcards: ${validCards.length} cards`);
    
    // Add header with controls
    const header = document.createElement('div');
    header.className = 'flashcards-header';
    header.innerHTML = `
        <div class="flashcards-info">
            <span class="card-count">${validCards.length} cards</span>
            <span class="card-progress"><span id="currentCard">0</span>/<span id="totalCards">${validCards.length}</span></span>
        </div>
        <div class="flashcards-controls">
            <button class="control-button" id="shuffleBtn" aria-label="Shuffle flashcards">🔀 Shuffle</button>
            <button class="control-button" id="resetBtn" aria-label="Reset all flashcards to unflipped">🔄 Reset</button>
        </div>
    `;
    container.appendChild(header);
    
    // Create cards container
    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'flashcards-container';
    cardsContainer.id = `cards-${containerId}`;
    
    validCards.forEach((card, index) => {
        const flashcardElement = createFlashcard(card, index, validCards.length, containerId);
        cardsContainer.appendChild(flashcardElement);
    });
    
    container.appendChild(cardsContainer);
    
    // Register container for state management
    flashcardState.register(containerId, cardsContainer);
    
    // Add control handlers
    const shuffleBtn = container.querySelector('#shuffleBtn');
    const resetBtn = container.querySelector('#resetBtn');
    
    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', () => {
            shuffleFlashcardsOptimized(cardsContainer, containerId);
            showNotification('Flashcards shuffled!');
        });
    }
    
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            resetAllFlashcards(cardsContainer, containerId);
            showNotification('All flashcards reset');
        });
    }
    
    // Restore previously flipped cards from session storage
    restoreFlashcardState(cardsContainer, containerId);
}

function createFlashcard(cardData, index, total, containerId) {
    if (!cardData || !cardData.question || !cardData.answer) {
        console.error('Invalid card data:', cardData);
        return document.createElement('div');
    }

    const card = document.createElement('div');
    card.className = 'flashcard';
    card.dataset.index = index;
    card.dataset.flipped = 'false';
    card.dataset.containerId = containerId;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `Card ${index + 1} of ${total}: ${cardData.question}`);
    card.setAttribute('aria-pressed', 'false');
    
    // Front side (question)
    const front = document.createElement('div');
    front.className = 'flashcard-front';
    front.setAttribute('aria-hidden', 'false');
    front.innerHTML = `
        <div class="flashcard-label">Question</div>
        <div class="flashcard-content">${sanitizeFlashcardContent(cardData.question)}</div>
        <div class="flashcard-hint">Click or press Enter to reveal answer</div>
    `;
    
    // Back side (answer)
    const back = document.createElement('div');
    back.className = 'flashcard-back';
    back.setAttribute('aria-hidden', 'true');
    
    let backHTML = `
        <div class="flashcard-label">Answer</div>
        <div class="flashcard-content">${sanitizeFlashcardContent(cardData.answer)}</div>
    `;
    
    if (cardData.explanation) {
        backHTML += `<div class="flashcard-explanation">${sanitizeFlashcardContent(cardData.explanation)}</div>`;
    }
    
    if (cardData.hack) {
        backHTML += `<div class="flashcard-hack">💡 Memory Hack: ${sanitizeFlashcardContent(cardData.hack)}</div>`;
    }
    
    backHTML += '<div class="flashcard-hint">Click or press Enter to flip back</div>';
    back.innerHTML = backHTML;
    
    card.appendChild(front);
    card.appendChild(back);
    
    // Add event handlers
    addFlashcardEventHandlers(card);
    
    return card;
}

function addFlashcardEventHandlers(card) {
    // Click handler for flipping
    card.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFlashcard(card);
    });
    
    // Keyboard accessibility
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            toggleFlashcard(card);
        }
        
        // Arrow key navigation between cards
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            navigateCards(card, 'next');
        }
        
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            navigateCards(card, 'prev');
        }
    });
    
    // Touch/Swipe support
    let touchStartX = 0;
    let touchStartY = 0;
    
    card.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });
    
    card.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;
        
        // Require mostly horizontal swipe
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
            toggleFlashcard(card);
        }
    }, { passive: true });
}

function navigateCards(currentCard, direction) {
    const container = currentCard.parentElement;
    if (!container) return;
    
    const cards = Array.from(container.querySelectorAll('.flashcard'));
    const currentIndex = cards.indexOf(currentCard);
    
    if (currentIndex === -1) return;
    
    let nextIndex;
    if (direction === 'next') {
        nextIndex = (currentIndex + 1) % cards.length;
    } else {
        nextIndex = (currentIndex - 1 + cards.length) % cards.length;
    }
    
    const nextCard = cards[nextIndex];
    if (nextCard) {
        nextCard.focus();
        nextCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function toggleFlashcard(card) {
    if (!card) return;

    const isFlipped = card.dataset.flipped === 'true';
    const front = card.querySelector('.flashcard-front');
    const back = card.querySelector('.flashcard-back');
    
    if (isFlipped) {
        card.classList.remove('flipped');
        card.dataset.flipped = 'false';
        card.setAttribute('aria-pressed', 'false');
        if (front) front.setAttribute('aria-hidden', 'false');
        if (back) back.setAttribute('aria-hidden', 'true');
    } else {
        card.classList.add('flipped');
        card.dataset.flipped = 'true';
        card.setAttribute('aria-pressed', 'true');
        if (front) front.setAttribute('aria-hidden', 'true');
        if (back) back.setAttribute('aria-hidden', 'false');
    }
    
    // Save state
    const containerId = card.dataset.containerId;
    const index = card.dataset.index;
    flashcardState.save(containerId, index, card.dataset.flipped === 'true');
    
    // Update progress
    updateFlashcardProgress(card.parentElement);
}

function updateFlashcardProgress(cardsContainer) {
    if (!cardsContainer) return;

    const flippedCards = cardsContainer.querySelectorAll('[data-flipped="true"]').length;
    const currentIndicator = cardsContainer.closest('[role="region"]')?.querySelector('#currentCard');
    
    if (currentIndicator) {
        currentIndicator.textContent = flippedCards;
    }
}

function resetAllFlashcards(cardsContainer, containerId) {
    if (!cardsContainer) return;

    cardsContainer.querySelectorAll('.flashcard').forEach((card, index) => {
        if (card.dataset.flipped === 'true') {
            card.classList.remove('flipped');
            card.dataset.flipped = 'false';
            card.setAttribute('aria-pressed', 'false');
            
            const front = card.querySelector('.flashcard-front');
            const back = card.querySelector('.flashcard-back');
            if (front) front.setAttribute('aria-hidden', 'false');
            if (back) back.setAttribute('aria-hidden', 'true');
            
            // Clear saved state
            flashcardState.save(containerId, index, false);
        }
    });
    
    updateFlashcardProgress(cardsContainer);
}

function shuffleFlashcardsOptimized(cardsContainer, containerId) {
    if (!cardsContainer) return;

    const cards = Array.from(cardsContainer.querySelectorAll('.flashcard'));
    
    if (cards.length === 0) return;
    
    // Fisher-Yates shuffle algorithm
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        
        // Swap card elements efficiently
        const temp = cards[i];
        cards[i] = cards[j];
        cards[j] = temp;
    }
    
    // Reorder DOM without cloning
    cards.forEach((card, index) => {
        card.dataset.index = index;
        cardsContainer.appendChild(card);
    });
    
    // Reset all cards
    resetAllFlashcards(cardsContainer, containerId);
}

function restoreFlashcardState(cardsContainer, containerId) {
    cardsContainer.querySelectorAll('.flashcard').forEach((card, index) => {
        const isFlipped = flashcardState.load(containerId, index);
        
        if (isFlipped) {
            card.classList.add('flipped');
            card.dataset.flipped = 'true';
            card.setAttribute('aria-pressed', 'true');
            
            const front = card.querySelector('.flashcard-front');
            const back = card.querySelector('.flashcard-back');
            if (front) front.setAttribute('aria-hidden', 'true');
            if (back) back.setAttribute('aria-hidden', 'false');
        }
    });
    
    updateFlashcardProgress(cardsContainer);
}

function showNotification(message) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.setAttribute('role', 'status');
    notification.setAttribute('aria-live', 'polite');
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}