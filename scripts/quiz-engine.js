// Quiz rendering and scoring logic with accessibility and error handling

// Utility: Sanitize HTML to prevent XSS
function sanitizeQuizContent(text) {
    if (!text || typeof text !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Validate quiz data structure
function validateQuizData(quizData) {
    if (!Array.isArray(quizData)) {
        console.error('Quiz data must be an array');
        return false;
    }

    return quizData.every((q, idx) => {
        if (!q.question || !Array.isArray(q.options) || !q.correct || !q.explanation) {
            console.warn(`Quiz question ${idx} missing required fields:`, q);
            return false;
        }
        if (q.options.length < 2) {
            console.warn(`Quiz question ${idx} has fewer than 2 options`);
            return false;
        }
        if (!['a', 'b', 'c', 'd'].includes(q.correct.toLowerCase())) {
            console.warn(`Quiz question ${idx} has invalid correct answer:`, q.correct);
            return false;
        }
        return true;
    });
}

function renderQuiz(container, quizData, topicKey) {
    if (!container) {
        console.error('No container provided for quiz');
        return;
    }

    if (!quizData || quizData.length === 0) {
        container.innerHTML = '<p class="no-content">No quiz available for this topic.</p>';
        return;
    }

    if (!validateQuizData(quizData)) {
        container.innerHTML = '<p class="no-content">Quiz data is invalid. Please contact support.</p>';
        return;
    }
    
    const quizState = {
        topic: topicKey || 'unknown',
        questions: quizData,
        currentQuestion: 0,
        userAnswers: [],
        score: 0,
        startTime: Date.now(),
        answered: false
    };
    
    renderQuestion(container, quizState);
}

function renderQuestion(container, quizState) {
    if (!container || !quizState) return;

    try {
        const q = quizState.questions[quizState.currentQuestion];
        const questionNum = quizState.currentQuestion + 1;
        const totalQuestions = quizState.questions.length;
        
        // Reset answered flag for new question
        quizState.answered = false;
        
        let html = `
            <div class="quiz-container" role="main" aria-label="Quiz">
                <div class="quiz-progress" role="progressbar" aria-valuenow="${questionNum}" aria-valuemin="1" aria-valuemax="${totalQuestions}">
                    Question ${questionNum} of ${totalQuestions}
                </div>
                <div class="quiz-question">
                    <h3>${sanitizeQuizContent(q.question)}</h3>
                    <div class="quiz-options" role="group" aria-label="Answer options">
        `;
        
        q.options.forEach((option, index) => {
            const optionLetter = String.fromCharCode(97 + index); // a, b, c, d
            html += `
                <label class="quiz-option">
                    <input 
                        type="radio" 
                        name="answer" 
                        value="${optionLetter}" 
                        id="option-${index}"
                        aria-label="Option ${optionLetter}: ${sanitizeQuizContent(option)}"
                    >
                    <span class="option-text">${sanitizeQuizContent(option)}</span>
                </label>
            `;
        });
        
        html += `
                    </div>
                </div>
                <div class="quiz-actions">
                    <button class="quiz-button" id="submitAnswer" aria-label="Submit answer">Submit Answer</button>
                </div>
                <div id="feedback" class="quiz-feedback" role="status" aria-live="polite"></div>
            </div>
        `;
        
        container.innerHTML = html;
        
        // Add event handlers
        const submitBtn = document.getElementById('submitAnswer');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                submitAnswer(container, quizState);
            });
        }
        
        // Keyboard support
        const radios = container.querySelectorAll('input[type="radio"]');
        radios.forEach(radio => {
            radio.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    submitAnswer(container, quizState);
                }
                // Arrow keys to navigate options
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const nextRadio = radio.nextElementSibling?.querySelector('input[type="radio"]') || radios[0];
                    nextRadio?.focus();
                }
                if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prevRadio = radio.previousElementSibling?.querySelector('input[type="radio"]') || radios[radios.length - 1];
                    prevRadio?.focus();
                }
            });
        });

        // Focus first option for accessibility
        if (radios.length > 0) {
            radios[0].focus();
        }
    } catch (error) {
        console.error('Error rendering question:', error);
        container.innerHTML = '<p class="error-message">An error occurred while loading the question. Please try again.</p>';
    }
}

function submitAnswer(container, quizState) {
    if (!container || !quizState) return;

    // Prevent double submission
    if (quizState.answered) return;

    const selected = container.querySelector('input[name="answer"]:checked');
    
    if (!selected) {
        showFeedback(container, 'Please select an answer before submitting.', 'warning');
        return;
    }
    
    try {
        const userAnswer = selected.value;
        const currentQ = quizState.questions[quizState.currentQuestion];
        const correctAnswer = currentQ.correct.toLowerCase();
        const isCorrect = userAnswer === correctAnswer;
        
        // Record answer
        quizState.userAnswers.push({
            question: currentQ.question,
            answer: userAnswer,
            correct: isCorrect,
            correctAnswer: correctAnswer,
            explanation: currentQ.explanation,
            whyWrong: currentQ.whyWrong || {},
            tip: currentQ.tip || ''
        });
        
        if (isCorrect) {
            quizState.score++;
        }
        
        // Mark as answered
        quizState.answered = true;
        
        // Show feedback
        showAnswerFeedback(container, currentQ, userAnswer, isCorrect);
        
        // Update button to "Next" or "Finish"
        const isLastQuestion = quizState.currentQuestion === quizState.questions.length - 1;
        const submitBtn = document.getElementById('submitAnswer');
        
        if (submitBtn) {
            submitBtn.textContent = isLastQuestion ? 'View Results' : 'Next Question';
            submitBtn.onclick = () => {
                if (isLastQuestion) {
                    showResults(container, quizState);
                } else {
                    quizState.currentQuestion++;
                    renderQuestion(container, quizState);
                }
            };
        }
        
        // Disable radio buttons after submission
        container.querySelectorAll('input[type="radio"]').forEach(radio => {
            radio.disabled = true;
        });
    } catch (error) {
        console.error('Error submitting answer:', error);
        showFeedback(container, 'An error occurred while processing your answer.', 'error');
    }
}

function showAnswerFeedback(container, question, userAnswer, isCorrect) {
    const feedback = document.getElementById('feedback');
    if (!feedback) return;

    const correctIndex = question.correct.toLowerCase().charCodeAt(0) - 97;
    const correctOptionText = question.options[correctIndex];
    
    let feedbackHTML = `
        <div class="feedback-result ${isCorrect ? 'correct' : 'incorrect'}" role="alert">
            <strong>${isCorrect ? '✓ Correct!' : '✗ Incorrect'}</strong>
        </div>
        <div class="feedback-explanation">
            <p><strong>Correct Answer:</strong> ${question.correct.toUpperCase()}) ${sanitizeQuizContent(correctOptionText)}</p>
            <p><strong>Explanation:</strong> ${sanitizeQuizContent(question.explanation)}</p>
    `;
    
    if (!isCorrect && question.whyWrong && question.whyWrong[userAnswer]) {
        feedbackHTML += `<p><strong>Why your answer was wrong:</strong> ${sanitizeQuizContent(question.whyWrong[userAnswer])}</p>`;
    }
    
    if (question.tip) {
        feedbackHTML += `<p class="feedback-tip">💡 <strong>Tip:</strong> ${sanitizeQuizContent(question.tip)}</p>`;
    }
    
    feedbackHTML += `</div>`;
    
    feedback.innerHTML = feedbackHTML;
}

function showResults(container, quizState) {
    if (!container || !quizState) return;

    try {
        const percentage = Math.round((quizState.score / quizState.questions.length) * 100);
        const timeSpent = Math.round((Date.now() - quizState.startTime) / 1000);
        const passed = percentage >= 70;
        
        let resultHTML = `
            <div class="quiz-result ${passed ? 'passed' : 'failed'}" role="main">
                <h2>${passed ? '🎉 Congratulations!' : '📚 Keep Learning'}</h2>
                <div class="result-score">
                    <div class="score-circle" role="img" aria-label="Quiz score">
                        <span class="score-number">${percentage}%</span>
                    </div>
                    <p class="score-text">${quizState.score} out of ${quizState.questions.length} correct</p>
                    <p class="score-time">Completed in ${timeSpent} seconds</p>
                </div>
                <div class="result-breakdown">
                    <h3>Question Breakdown:</h3>
                    <ul class="answer-list" role="list">
        `;
        
        quizState.userAnswers.forEach((answer, index) => {
            const questionPreview = sanitizeQuizContent(answer.question.substring(0, 50));
            resultHTML += `
                <li class="${answer.correct ? 'correct-answer' : 'wrong-answer'}" role="listitem">
                    <strong>Q${index + 1}:</strong> ${questionPreview}${answer.question.length > 50 ? '...' : ''}
                    <span class="answer-indicator" aria-label="${answer.correct ? 'Correct' : 'Incorrect'}">${answer.correct ? '✓' : '✗'}</span>
                </li>
            `;
        });
        
        resultHTML += `
                    </ul>
                </div>
                <div class="result-actions">
                    <button class="quiz-button" onclick="retakeQuiz('${quizState.topic}', this)" aria-label="Retake the quiz">Retake Quiz</button>
                    <button class="quiz-button secondary" onclick="downloadQuizPDF('${quizState.topic}')" aria-label="Download PDF report">Download PDF Report</button>
                </div>
            </div>
        `;
        
        container.innerHTML = resultHTML;
        
        // Mark section as complete if passed
        if (passed && typeof markSectionComplete === 'function') {
            markSectionComplete(quizState.topic);
        }
        
        // Store quiz results for PDF generation
        window.lastQuizResults = {
            topic: quizState.topic,
            questions: quizState.questions,
            userAnswers: quizState.userAnswers,
            score: quizState.score
        };
        
        // Show simulation section with quiz results
        showSimulationSection(quizState.topic, percentage, quizState.score, quizState.questions.length);
    } catch (error) {
        console.error('Error showing results:', error);
        container.innerHTML = '<p class="error-message">An error occurred while generating results. Please try again.</p>';
    }
}

function showSimulationSection(topic, percentage, score, totalQuestions) {
    const simulationSection = document.getElementById(`${topic}SimulationSection`);
    const quizSection = document.getElementById(`${topic}QuizSection`);
    const scoreElement = document.getElementById(`${topic}QuizScore`);
    
    if (simulationSection) {
        // Update quiz score display
        if (scoreElement) {
            scoreElement.innerHTML = `
                <strong>Quiz Complete! 🎯</strong><br>
                You scored <strong>${score}/${totalQuestions}</strong> (${percentage}%)<br>
                <em>Now test your skills in a real-world call simulation:</em>
            `;
        }
        
        // Show simulation section
        simulationSection.style.display = 'block';
        simulationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function retakeQuiz(topicKey, buttonElement) {
    if (!topicKey || typeof topicKey !== 'string') {
        console.error('Invalid topic key');
        return;
    }

    try {
        const quizContainer = buttonElement?.closest('[role="main"]')?.parentElement;
        const lesson = window.lessons && window.lessons[topicKey];
        
        if (lesson && lesson.quiz && quizContainer) {
            // Hide simulation section when retaking
            const simulationSection = document.getElementById(`${topicKey}SimulationSection`);
            if (simulationSection) {
                simulationSection.style.display = 'none';
            }
            renderQuiz(quizContainer, lesson.quiz, topicKey);
        } else {
            console.error('Could not find quiz container or lesson data');
        }
    } catch (error) {
        console.error('Error restarting quiz:', error);
    }
}

function downloadQuizPDF(topicKey) {
    if (!window.lastQuizResults) {
        console.warn('No quiz results available to download');
        return;
    }

    if (typeof generatePDF !== 'function') {
        console.error('PDF generation function not available');
        alert('PDF generation is not available. Please ensure the PDF library is loaded.');
        return;
    }

    try {
        generatePDF(
            window.lastQuizResults.topic,
            window.lastQuizResults.questions,
            window.lastQuizResults.userAnswers,
            window.lastQuizResults.score
        );
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Failed to generate PDF. Please check the console for details.');
    }
}

function showFeedback(container, message, type = 'info') {
    const feedback = document.getElementById('feedback');
    if (!feedback) return;

    feedback.innerHTML = `<div class="feedback-${type}" role="alert">${sanitizeQuizContent(message)}</div>`;
    
    // Auto-clear non-error messages
    if (type !== 'error') {
        setTimeout(() => {
            if (feedback.innerHTML.includes(message)) {
                feedback.innerHTML = '';
            }
        }, 3000);
    }
}