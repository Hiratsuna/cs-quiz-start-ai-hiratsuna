// Call simulation logic with branching scenarios
// Utility: Sanitize HTML to prevent XSS
function sanitizeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
// Track active listeners to prevent duplicates
let activeKeyListener = null;
function startSimulation(topic) {
    if (!topic || typeof topic !== 'string') {
        console.error('Invalid topic provided to startSimulation');
        return;
    }
    const container = document.getElementById(topic + 'Simulation');
    if (!container) {
        console.error(`Simulation container not found for topic: ${topic}`);
        return;
    }
    container.innerHTML = '<div class="simulation-loading">Loading simulation...</div>';
    const lesson = window.lessons && window.lessons[topic];
    const simulation = lesson ? lesson.simulation : null;
    if (!simulation || !simulation.steps || simulation.steps.length === 0) {
        container.innerHTML = '<p class="no-content">No simulation available for this topic yet.</p>';
        return;
    }
    const simulationState = {
        topic: topic,
        simulation: simulation,
        currentStepId: 0,
        score: 0,
        maxScore: calculateMaxScore(simulation.steps),
        conversation: [],
        startTime: Date.now()
    };
    renderSimulationStep(container, simulationState);
}
function calculateMaxScore(steps) {
    let maxScore = 0;
    steps.forEach(step => {
        if (step.options && Array.isArray(step.options)) {
            const stepMax = Math.max(...step.options.map(opt => opt.points || 0));
            maxScore += stepMax;
        }
    });
    return maxScore;
}
function findStepById(steps, id) {
    if (!Array.isArray(steps)) return null;
    return steps.find(step => step.id === id);
}
function renderSimulationStep(container, state) {
    if (!container || !state) return;
    const step = findStepById(state.simulation.steps, state.currentStepId);
    if (!step) {
        showSimulationResults(container, state);
        return;
    }
    if (!step.customer || !step.options || step.options.length === 0) {
        showSimulationResults(container, state);
        return;
    }
    const stepNumber = state.conversation.length + 1;
    let html = `
        <div class="simulation-step">
            <div class="simulation-progress">
                Step ${stepNumber} | Score: ${state.score}/${state.maxScore}
            </div>
            <div class="customer-message">
                <div class="message-label">📞 Customer says:</div>
                <div class="message-content">${sanitizeHTML(step.customer)}</div>
            </div>
            <div class="response-options">
                <div class="options-label">Your response:</div>
    `;
    step.options.forEach((option, index) => {
        html += `
            <label class="simulation-option">
                <input type="radio" name="simResponse" value="${index}" id="sim-opt-${index}">
                <span class="option-text">${sanitizeHTML(option.text)}</span>
            </label>
        `;
    });
    html += `
            </div>
            <div class="simulation-actions">
                <button class="quiz-button" id="submitSimResponse">Submit Response</button>
            </div>
            <div id="simFeedback" class="simulation-feedback"></div>
        </div>
    `;
    container.innerHTML = html;
    if (activeKeyListener) {
        document.removeEventListener('keydown', activeKeyListener);
    }
    const submitBtn = document.getElementById('submitSimResponse');
    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            submitSimulationResponse(container, state, step);
        });
        activeKeyListener = (e) => {
            if (e.key === 'Enter' && document.activeElement?.closest('.simulation-step')) {
                submitSimulationResponse(container, state, step);
            }
        };
        document.addEventListener('keydown', activeKeyListener);
    }
}
function submitSimulationResponse(container, state, step) {
    const selected = container.querySelector('input[name="simResponse"]:checked');
    if (!selected) {
        showSimFeedback(container, 'Please select a response before continuing.', 'warning');
        return;
    }
    const optionIndex = parseInt(selected.value);
    const choice = step.options[optionIndex];
    if (!choice) return;
    state.score += choice.points || 0;
    state.conversation.push({
        customer: step.customer,
        userResponse: choice.text,
        feedback: choice.feedback,
        correct: choice.correct,
        points: choice.points || 0
    });
    showSimFeedback(container, choice.feedback, choice.correct ? 'correct' : 'incorrect');
    container.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.disabled = true;
    });
    const submitBtn = document.getElementById('submitSimResponse');
    if (submitBtn) {
        submitBtn.textContent = 'Continue';
        submitBtn.onclick = () => {
            state.currentStepId = choice.next;
            renderSimulationStep(container, state);
        };
    }
}
function showSimFeedback(container, message, type) {
    const feedback = document.getElementById('simFeedback');
    if (feedback) {
        feedback.innerHTML = `<div class="feedback-${type}">${sanitizeHTML(message)}</div>`;
    }
}
function showSimulationResults(container, state) {
    if (!container || !state) return;
    const percentage = state.maxScore > 0 
        ? Math.round((state.score / state.maxScore) * 100) 
        : 0;
    const timeSpent = Math.round((Date.now() - state.startTime) / 1000);
    const passed = percentage >= 70;
    let html = `
        <div class="simulation-result ${passed ? 'passed' : 'failed'}">
            <h3>${passed ? '🎉 Great Job!' : '📚 Keep Practicing'}</h3>
            <div class="result-score">
                <div class="score-circle">
                    <span class="score-number">${percentage}%</span>
                </div>
                <p class="score-text">${state.score} out of ${state.maxScore} points</p>
                <p class="score-time">Completed in ${timeSpent} seconds</p>
            </div>
            <div class="result-breakdown">
                <h4>Conversation Transcript:</h4>
                <div class="conversation-log">
    `;
    state.conversation.forEach((turn, index) => {
        html += `
            <div class="conversation-turn ${turn.correct ? 'correct-turn' : 'incorrect-turn'}">
                <div class="turn-number">Turn ${index + 1}</div>
                <div class="customer-line"><strong>Customer:</strong> ${sanitizeHTML(turn.customer)}</div>
                <div class="user-line"><strong>You:</strong> ${sanitizeHTML(turn.userResponse)}</div>
                <div class="feedback-line">
                    <strong>Feedback:</strong> ${sanitizeHTML(turn.feedback)} 
                    <span class="points-badge">${turn.points}pts</span>
                </div>
            </div>
        `;
    });
    html += `
                </div>
            </div>
            <div class="result-actions">
                <button class="quiz-button" onclick="retakeSimulation('${state.topic}', this)">Retry Simulation</button>
                <button class="quiz-button secondary" onclick="downloadSimulationPDF('${state.topic}')">Download PDF Report</button>
            </div>
        </div>
    `;
    container.innerHTML = html;
    if (activeKeyListener) {
        document.removeEventListener('keydown', activeKeyListener);
        activeKeyListener = null;
    }
    window.lastSimulationResults = state;
    if (passed && typeof markSectionComplete === 'function') {
        markSectionComplete(state.topic);
    }
}
function retakeSimulation(topic, buttonElement) {
    const container = buttonElement?.closest('.simulation') || document.getElementById(topic + 'Simulation');
    if (container) {
        startSimulation(topic);
    }
}
function downloadSimulationPDF(topic) {
    if (window.lastSimulationResults && typeof generateSimulationPDF === 'function') {
        const state = window.lastSimulationResults;
        generateSimulationPDF(
            state.topic,
            state.conversation,
            state.score,
            state.maxScore
        );
    } else {
        console.warn('PDF generation not available or no results to download');
    }
}
function generateSimulationPDF(topic, conversation, score, maxScore) {
    console.warn('generateSimulationPDF() stub - implement in pdf-generator.js');
}
function markSectionComplete(topic) {
    console.log(`Marking ${topic} as complete`);
    if (localStorage) {
        const completed = JSON.parse(localStorage.getItem('completedTopics') || '[]');
        if (!completed.includes(topic)) {
            completed.push(topic);
            localStorage.setItem('completedTopics', JSON.stringify(completed));
        }
    }
}