// PDF generation for quiz and simulation results with error handling and optimization

// PDF Configuration
const PDF_CONFIG = {
    margin: 10,
    lineHeight: 7,
    sectionSpacing: 20,
    pageBreakThreshold: 20,
    fontSize: {
        title: 16,
        section: 14,
        body: 12,
        small: 10
    }
};

// Validate jsPDF availability
function validatePDFLibrary() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        console.error('jsPDF library not loaded. Please include jsPDF in your HTML.');
        return false;
    }
    return true;
}

// Sanitize text for PDF
function sanitizePDFText(text) {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/[\r\n]/g, ' ').trim();
}

// Helper: Add text with automatic page breaks
function addTextWithPageBreak(doc, text, x, y, options = {}) {
    const {
        maxWidth = doc.internal.pageSize.width - (2 * PDF_CONFIG.margin),
        fontSize = PDF_CONFIG.fontSize.body,
        pageBreakThreshold = PDF_CONFIG.pageBreakThreshold
    } = options;

    doc.setFontSize(fontSize);
    const splitText = doc.splitTextToSize(text, maxWidth);
    const textHeight = splitText.length * PDF_CONFIG.lineHeight;
    
    // Check if we need a page break
    if (y + textHeight > doc.internal.pageSize.height - pageBreakThreshold) {
        doc.addPage();
        y = PDF_CONFIG.margin;
    }
    
    doc.text(splitText, x, y);
    return y + textHeight;
}

// Helper: Add section header
function addSectionHeader(doc, title, x, y) {
    y = addTextWithPageBreak(doc, title, x, y, {
        fontSize: PDF_CONFIG.fontSize.section,
        pageBreakThreshold: PDF_CONFIG.pageBreakThreshold + 10
    });
    return y + PDF_CONFIG.sectionSpacing / 2;
}

// Helper: Check if library is available, show warning if not
function checkPDFLibrary() {
    if (!validatePDFLibrary()) {
        alert('PDF generation is not available. Please ensure jsPDF is loaded.');
        return false;
    }
    return true;
}

function generatePDF(sectionKey, questions, userAnswers, score) {
    if (!checkPDFLibrary()) return;

    // Validate inputs
    if (!sectionKey || typeof sectionKey !== 'string') {
        console.error('Invalid section key');
        return;
    }

    if (!Array.isArray(questions) || questions.length === 0) {
        console.error('Invalid or empty questions array');
        return;
    }

    if (!Array.isArray(userAnswers) || userAnswers.length !== questions.length) {
        console.error('User answers length does not match questions length');
        return;
    }

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const x = PDF_CONFIG.margin;
        let y = PDF_CONFIG.margin + 10;

        // Title
        doc.setFontSize(PDF_CONFIG.fontSize.title);
        doc.text(`Quiz Report: ${sanitizePDFText(sectionKey.toUpperCase())}`, x, y);
        y += PDF_CONFIG.sectionSpacing;

        // Score summary
        const percentage = Math.round((score / questions.length) * 100);
        y = addTextWithPageBreak(doc, 
            `Score: ${score} / ${questions.length} (${percentage}%)`, 
            x, y, 
            { fontSize: PDF_CONFIG.fontSize.body }
        );

        y = addTextWithPageBreak(doc, 
            `Timestamp: ${new Date().toLocaleString()}`, 
            x, y, 
            { fontSize: PDF_CONFIG.fontSize.small }
        );
        y += PDF_CONFIG.sectionSpacing;

        // Questions section
        y = addSectionHeader(doc, 'Questions and Answers:', x, y);

        questions.forEach((q, idx) => {
            const ua = userAnswers[idx];
            
            const questionText = `Q${idx + 1}: ${sanitizePDFText(q.question)}`;
            y = addTextWithPageBreak(doc, questionText, x, y);

            const userAnswer = `Your Answer: ${sanitizePDFText(ua.answer).toUpperCase()}`;
            y = addTextWithPageBreak(doc, userAnswer, x, y, 
                { fontSize: PDF_CONFIG.fontSize.small }
            );

            const correctAnswer = `Correct Answer: ${sanitizePDFText(q.correct).toUpperCase()}`;
            y = addTextWithPageBreak(doc, correctAnswer, x, y, 
                { fontSize: PDF_CONFIG.fontSize.small }
            );

            if (q.explanation) {
                const explanationText = `Explanation: ${sanitizePDFText(q.explanation)}`;
                y = addTextWithPageBreak(doc, explanationText, x, y, 
                    { fontSize: PDF_CONFIG.fontSize.small }
                );
            }

            y += PDF_CONFIG.lineHeight * 2;
        });

        // Weak areas section
        const weakAreas = userAnswers.filter(ua => !ua.correct);
        if (weakAreas.length > 0) {
            y += PDF_CONFIG.sectionSpacing;
            y = addSectionHeader(doc, 'Areas for Improvement:', x, y);

            weakAreas.forEach((wa, idx) => {
                const question = questions.find(q => q.question === wa.question);
                if (!question) return;

                const weakText = `${idx + 1}. ${sanitizePDFText(question.question)}`;
                y = addTextWithPageBreak(doc, weakText, x, y);
                y += PDF_CONFIG.lineHeight;
            });
        }

        // Summary section
        y += PDF_CONFIG.sectionSpacing;
        y = addSectionHeader(doc, 'Summary and Recommendations:', x, y);

        const summary = weakAreas.length > 0 
            ? 'Focus on reviewing the weak areas identified above.'
            : 'Great job! No major weak areas. Consider tackling advanced topics.';
        
        y = addTextWithPageBreak(doc, summary, x, y);

        const recommendation = 'Recommended revision path: Re-read the lesson section, practice flashcards, and retake the quiz to reinforce learning.';
        y = addTextWithPageBreak(doc, recommendation, x, y, 
            { fontSize: PDF_CONFIG.fontSize.small }
        );

        // Generate filename with timestamp
        const filename = `${sanitizePDFText(sectionKey)}-quiz-report-${Date.now()}.pdf`;
        doc.save(filename);
        
        console.log(`PDF generated successfully: ${filename}`);
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Failed to generate PDF. Please check the console for details.');
    }
}

function generateSimulationPDF(topic, conversation, score, maxScore) {
    if (!checkPDFLibrary()) return;

    // Validate inputs
    if (!topic || typeof topic !== 'string') {
        console.error('Invalid topic');
        return;
    }

    if (!Array.isArray(conversation) || conversation.length === 0) {
        console.error('Invalid or empty conversation array');
        return;
    }

    if (typeof score !== 'number' || typeof maxScore !== 'number' || maxScore <= 0) {
        console.error('Invalid score parameters');
        return;
    }

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const x = PDF_CONFIG.margin;
        let y = PDF_CONFIG.margin + 10;

        // Title
        doc.setFontSize(PDF_CONFIG.fontSize.title);
        doc.text(`Simulation Report: ${sanitizePDFText(topic.toUpperCase())}`, x, y);
        y += PDF_CONFIG.sectionSpacing;

        // Score summary
        const percentage = Math.round((score / maxScore) * 100);
        y = addTextWithPageBreak(doc, 
            `Score: ${score} / ${maxScore} (${percentage}%)`, 
            x, y, 
            { fontSize: PDF_CONFIG.fontSize.body }
        );

        y = addTextWithPageBreak(doc, 
            `Timestamp: ${new Date().toLocaleString()}`, 
            x, y, 
            { fontSize: PDF_CONFIG.fontSize.small }
        );
        y += PDF_CONFIG.sectionSpacing;

        // Conversation section
        y = addSectionHeader(doc, 'Conversation Transcript:', x, y);

        conversation.forEach((step, idx) => {
            const customerText = `Customer ${idx + 1}: ${sanitizePDFText(step.customer)}`;
            y = addTextWithPageBreak(doc, customerText, x, y);

            const userText = `Your Response: ${sanitizePDFText(step.userResponse)}`;
            y = addTextWithPageBreak(doc, userText, x, y, 
                { fontSize: PDF_CONFIG.fontSize.small }
            );

            const feedbackText = `Feedback: ${sanitizePDFText(step.feedback)} (${step.correct ? 'Correct' : 'Incorrect'}) - ${step.points}pts`;
            y = addTextWithPageBreak(doc, feedbackText, x, y, 
                { fontSize: PDF_CONFIG.fontSize.small }
            );

            y += PDF_CONFIG.lineHeight * 2;
        });

        // Weak areas section
        const weakAreas = conversation.filter(step => !step.correct);
        if (weakAreas.length > 0) {
            y += PDF_CONFIG.sectionSpacing;
            y = addSectionHeader(doc, 'Situations to Practice:', x, y);

            weakAreas.forEach((wa, idx) => {
                const weakText = `${idx + 1}. Customer said: "${sanitizePDFText(wa.customer)}"`;
                y = addTextWithPageBreak(doc, weakText, x, y);
                y += PDF_CONFIG.lineHeight;
            });
        }

        // Summary section
        y += PDF_CONFIG.sectionSpacing;
        y = addSectionHeader(doc, 'Summary and Recommendations:', x, y);

        const summary = weakAreas.length > 0 
            ? 'Focus on improving responses in the situations identified above.'
            : 'Excellent performance! You handled all scenarios well.';
        
        y = addTextWithPageBreak(doc, summary, x, y);

        const recommendation = 'Recommended next steps: Practice more simulations, review lesson scripts, and focus on de-escalation techniques for challenging situations.';
        y = addTextWithPageBreak(doc, recommendation, x, y, 
            { fontSize: PDF_CONFIG.fontSize.small }
        );

        // Generate filename with timestamp
        const filename = `${sanitizePDFText(topic)}-simulation-report-${Date.now()}.pdf`;
        doc.save(filename);
        
        console.log(`PDF generated successfully: ${filename}`);
    } catch (error) {
        console.error('Error generating simulation PDF:', error);
        alert('Failed to generate PDF. Please check the console for details.');
    }
}