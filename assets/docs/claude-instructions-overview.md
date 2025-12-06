# Sky UK Customer Support Training Platform - Complete README

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Features & Systems](#features--systems)
3. [How the Platform Works](#how-the-platform-works)
4. [File Structure](#file-structure)
5. [Adding New Lessons](#adding-new-lessons)
6. [Running Locally](#running-locally)
7. [Customization Guide](#customization-guide)
8. [Troubleshooting](#troubleshooting)
9. [Future Enhancements](#future-enhancements)

---

## 📖 Project Overview

The **Sky UK Customer Support Training Platform** is a comprehensive, interactive learning system designed for call center agent onboarding and continuous training. It provides a structured curriculum covering:

- Billing & pricing issue resolution
- Contract & cancellation handling
- Broadband technical troubleshooting
- Angry customer de-escalation
- Ethical upselling techniques
- ADHD-optimized workflow systems
- Quick reference materials

### Purpose

This platform transforms dense training documentation into an engaging, multi-modal learning experience through:

- **Interactive quizzes** with instant feedback
- **Realistic call simulations** with branching scenarios
- **Flashcard-based review** for key concepts
- **Full lesson access** via modal dialogs
- **PDF reports** for progress tracking and revision
- **Progress tracking** across all modules

### Target Users

- New customer support agents
- Experienced agents seeking skill refresh
- Training supervisors monitoring progress
- Quality assurance teams

---

## 🎯 Features & Systems

### 1. Lesson Modal System

**What it does:**
- Displays full lesson content in an overlay modal
- Preserves formatting from markdown source
- Allows scrolling through extensive content
- Closes cleanly without page reload

**How it works:**
- Each lesson has a "View Full Lesson" button
- Clicking loads content from `data/data.json`
- Modal renders HTML-formatted lesson text
- Close button or outside-click dismisses modal

**Data structure:**
```json
{
  "lessons": {
    "billing": {
      "title": "Billing & Pricing Issues",
      "content": "<h2>Full HTML content here</h2>..."
    }
  }
}
```

### 2. Standard Quiz System

**What it does:**
- Multiple-choice questions with single correct answer
- Instant feedback with explanations
- Tracks score and completion time
- Generates detailed results report

**How it works:**
1. Questions load from `data.json` quiz array
2. User selects one answer per question
3. System validates and provides feedback
4. Shows correct answer, explanation, and tips
5. Final results display score percentage and breakdown
6. PDF export option for review

**Question format:**
```json
{
  "question": "What is the root cause?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct": "b",
  "explanation": "Why B is correct",
  "whyWrong": {
    "a": "Why A is wrong",
    "c": "Why C is wrong"
  },
  "tip": "Memory aid"
}
```

### 3. Call Simulation System

**What it does:**
- Simulates realistic customer service calls
- Branching scenarios based on user choices
- Scores responses and provides coaching feedback
- Creates transcript of conversation

**How it works:**
1. Customer message appears
2. User selects from 2-4 response options
3. System evaluates choice (correct/incorrect + points)
4. Provides immediate feedback
5. Branches to next step based on selection
6. Continues until conversation endpoint
7. Displays final score and full transcript

**Simulation structure:**
```json
{
  "steps": [
    {
      "id": 0,
      "customer": "Customer message",
      "options": [
        {
          "text": "Response option",
          "correct": true,
          "points": 10,
          "feedback": "Coaching feedback",
          "next": 1
        }
      ]
    }
  ]
}
```

### 4. Flashcard System

**What it does:**
- Click-to-flip flashcards for quick review
- Organized by topic
- Shows question → answer → explanation → memory hack

**How it works:**
- Rendered in grid layout (responsive)
- Click or keyboard (Enter/Space) to flip
- Front shows question
- Back shows answer, explanation, and ADHD-friendly mnemonic

**Flashcard format:**
```json
{
  "question": "What to check first?",
  "answer": "Router lights",
  "explanation": "Visual status indicators",
  "hack": "GREEN = Good, RED = Bad"
}
```

### 5. PDF Generator System

**What it does:**
- Exports quiz results to professional PDF
- Includes full question breakdown
- Highlights weak areas
- Provides revision recommendations
- Works for both standard quizzes and simulations

**Generated content:**
- Header with topic and score
- Timestamp
- Question-by-question analysis
- User answer vs. correct answer
- Explanations for all questions
- Weak areas summary with flashcard suggestions
- Recommended revision path

**Technology:**
- Uses jsPDF library
- Client-side generation (no server required)
- Auto-downloads to user's device

### 6. Progress Tracking

**What it does:**
- Tracks completed sections
- Shows overall progress percentage
- Persists across sessions

**How it works:**
- Stores completion in browser localStorage
- Updates when quiz/simulation passed (≥70%)
- Displays in header progress bar
- Loads on page refresh

---

## 🔧 How the Platform Works

### Data Flow Architecture

```
┌─────────────────┐
│  data.json      │
│  (All content)  │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  script.js      │
│  (Loads data)   │
└────────┬────────┘
         │
         ├──→ Lesson Content → Modal
         ├──→ Flashcards → flashcards.js
         ├──→ Quiz Data → quiz-engine.js
         └──→ Simulation → call-simulations.js
                 │
                 ↓
         ┌───────────────┐
         │ User Actions  │
         └───────┬───────┘
                 │
                 ↓
         ┌───────────────┐
         │ PDF Generator │
         │ (Results)     │
         └───────────────┘
```

### Page Load Sequence

1. **DOMContentLoaded** event fires
2. `script.js` fetches `data/data.json`
3. Data stored in `window.lessons` global
4. `initializeAllSections()` runs:
   - Renders lesson summaries
   - Populates flashcards
   - Initializes quizzes
   - Sets up simulations
5. Navigation hash changes trigger section display
6. Progress loaded from localStorage

### Quiz Workflow

```
User clicks "Start Quiz"
    ↓
renderQuiz() loads questions
    ↓
Display question 1
    ↓
User selects answer
    ↓
submitAnswer() validates
    ↓
Show feedback (correct/incorrect)
    ↓
Move to next question or show results
    ↓
showResults() displays score
    ↓
Option to generate PDF or retake
```

### Simulation Workflow

```
User clicks "Start Call Simulation"
    ↓
startSimulation() loads first step
    ↓
Display customer message
    ↓
Show response options
    ↓
User selects response
    ↓
submitSimulationResponse() evaluates
    ↓
Show feedback, award points
    ↓
Branch to next step based on choice
    ↓
Repeat until conversation ends
    ↓
showSimulationResults() displays:
    - Final score
    - Full transcript
    - Feedback for each turn
    ↓
Option to retry or download PDF
```

### Modal System Workflow

```
User clicks "View Full Lesson"
    ↓
openLessonModal(topic) retrieves data
    ↓
Inject HTML content into modal body
    ↓
Display modal overlay
    ↓
User scrolls/reads content
    ↓
Click X or outside modal to close
    ↓
Modal hidden (content remains for next open)
```

---

## 📁 File Structure

```
sky-uk-training-platform/
│
├── index.html                  # Main platform page
│
├── styles/
│   └── styles.css             # All styling (responsive)
│
├── scripts/
│   ├── script.js              # Main app logic, data loading
│   ├── flashcards.js          # Flashcard rendering & interaction
│   ├── quiz-engine.js         # Quiz logic, scoring, results
│   ├── call-simulations.js    # Simulation branching, transcript
│   └── pdf-generator.js       # PDF export functionality
│
├── data/
│   └── data.json              # All lesson content, quizzes, flashcards
│
├── assets/
│   └── docs/
│       └── lessons/
│           ├── billing_issues_guide.md
│           ├── contract_cancellation_guide.md
│           ├── broadband_technical_guide.md
│           ├── angry_customer_handling.md
│           ├── upselling_guide.md
│           ├── adhd_workflow_system.md
│           ├── master_cheat_sheet.md
│           ├── training_summary.md
│           └── sky_category_analysis.md
│
└── README.md                  # This file
```

### File Responsibilities

#### `index.html`
- Single-page application structure
- Navigation menu
- Section containers for each topic
- Modal dialog structure
- Loads all scripts and stylesheets

#### `styles/styles.css`
- Complete styling for all components
- Responsive design (mobile, tablet, desktop)
- Flashcard flip animations
- Modal overlay effects
- Quiz/simulation UI styling
- Print-friendly styles

#### `scripts/script.js`
**Main application controller:**
- Fetches and parses `data.json`
- Initializes all sections on page load
- Manages navigation between topics
- Handles progress tracking (localStorage)
- Controls modal open/close
- Coordinates between all other scripts

#### `scripts/flashcards.js`
**Flashcard system:**
- Renders flashcard grid from data
- Handles click/keyboard flip interactions
- Creates front/back card structure
- Shuffle functionality (optional)

#### `scripts/quiz-engine.js`
**Quiz functionality:**
- Renders questions one at a time
- Validates user answers
- Provides instant feedback with explanations
- Calculates scores and percentages
- Generates results screen
- Tracks user answers for PDF export

#### `scripts/call-simulations.js`
**Call simulation engine:**
- Loads branching scenario steps
- Handles user response selection
- Evaluates choices and awards points
- Branches to next step based on selection
- Builds conversation transcript
- Generates final results with full dialogue

#### `scripts/pdf-generator.js`
**PDF export:**
- Uses jsPDF library (loaded via CDN)
- Generates quiz report with:
  - Score breakdown
  - Question analysis
  - Weak areas
  - Flashcard recommendations
- Generates simulation report with:
  - Conversation transcript
  - Feedback for each turn
  - Final score and recommendations
- Auto-downloads PDF to user's device

#### `data/data.json`
**Central data store:**
- Lesson titles and HTML content
- Flashcard sets for each topic
- Quiz questions with answers/explanations
- Call simulation scenarios with branching
- Scripts and coaching notes

---

## ➕ Adding New Lessons

### Step-by-Step Guide

#### 1. Prepare Your Content

Create your lesson content in Markdown format with these sections:

- **Root Cause Analysis**
- **Customer Psychology**
- **Step-by-Step Handling Process**
- **Scripts and Examples**
- **Do/Don't Lists**
- **Quick Cheat Sheet**

#### 2. Convert Markdown to HTML

Use a Markdown-to-HTML converter (online tool or VS Code extension) to convert your lesson.

**Important formatting:**
- `#` → `<h2>`
- `##` → `<h3>`
- Preserve code blocks as `<pre><code>`
- Keep lists as `<ul>` and `<ol>`

#### 3. Add to `data.json`

Open `data/data.json` and add a new lesson object:

```json
{
  "lessons": {
    "your_topic_key": {
      "title": "Your Lesson Title",
      "content": "<h2>Your HTML content here...</h2>",
      "flashcards": [
        {
          "question": "Key concept question?",
          "answer": "Brief answer",
          "explanation": "Why this matters",
          "hack": "Memory trick (ACRONYM)"
        }
      ],
      "quiz": [
        {
          "question": "Quiz question?",
          "options": ["A", "B", "C", "D"],
          "correct": "b",
          "explanation": "Why B is correct",
          "whyWrong": {
            "a": "Why A is wrong",
            "c": "Why C is wrong"
          },
          "tip": "Study tip"
        }
      ],
      "simulation": {
        "steps": [
          {
            "id": 0,
            "customer": "Customer says something",
            "options": [
              {
                "text": "Your response option",
                "correct": true,
                "points": 10,
                "feedback": "Why this is good/bad",
                "next": 1
              }
            ]
          }
        ]
      }
    }
  }
}
```

#### 4. Add Section to `index.html`

Insert a new section in the `<main>` area:

```html
<section id="your_topic_key" class="section">
    <div class="lesson-card" id="your_topic_keyContent">
        <h2>📘 Your Lesson Title</h2>
        <p class="loading">Loading lesson content...</p>
    </div>
    
    <div class="flashcards-section">
        <h3>🃏 Quick Recap Flashcards - Tap to Flip</h3>
        <div class="flashcard-grid" id="your_topic_keyFlashcards"></div>
    </div>
    
    <div class="quiz-container">
        <h3>✅ Test Your Knowledge: Your Topic Quiz</h3>
        <button class="view-lesson" data-topic="your_topic_key">View Full Lesson</button>
        <div id="your_topic_keyQuiz"></div>
        <button class="start-simulation" data-topic="your_topic_key">Start Call Simulation</button>
        <div id="your_topic_keySimulation" class="simulation"></div>
    </div>
</section>
```

#### 5. Add Navigation Link

In the `<nav>` section of `index.html`:

```html
<li><a href="#your_topic_key">Your Topic Name</a></li>
```

#### 6. Test Your New Lesson

1. Refresh the page
2. Click navigation link to your new section
3. Verify:
   - Lesson summary displays
   - "View Full Lesson" opens modal with content
   - Flashcards render and flip
   - Quiz questions load and function
   - Simulation starts and branches correctly
   - PDF exports work

---

## 🚀 Running Locally

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (required for loading JSON files)

### Option 1: VS Code Live Server (Recommended)

1. **Install VS Code:**
   - Download from [code.visualstudio.com](https://code.visualstudio.com)

2. **Install Live Server Extension:**
   - Open VS Code
   - Click Extensions icon (or `Ctrl+Shift+X`)
   - Search "Live Server"
   - Install by Ritwick Dey

3. **Open Project:**
   - File → Open Folder
   - Select your project folder

4. **Start Server:**
   - Right-click `index.html`
   - Select "Open with Live Server"
   - Browser opens automatically at `http://127.0.0.1:5500`

5. **Auto-reload:**
   - Changes to files auto-refresh browser

### Option 2: Python HTTP Server

1. **Open Terminal** in project directory

2. **Python 3.x:**
   ```bash
   python -m http.server 8000
   ```

3. **Python 2.x:**
   ```bash
   python -m SimpleHTTPServer 8000
   ```

4. **Access:**
   - Open browser to `http://localhost:8000`

### Option 3: Node.js HTTP Server

1. **Install http-server globally:**
   ```bash
   npm install -g http-server
   ```

2. **Run in project directory:**
   ```bash
   http-server -p 8000
   ```

3. **Access:**
   - Open browser to `http://localhost:8000`

### Why a Server is Required

**Cannot open `index.html` directly in browser** because:
- Modern browsers block local file access for security (CORS policy)
- JSON files won't load without HTTP protocol
- Features like fetch() require a server context

---

## 🎨 Customization Guide

### Branding & Colors

Edit `styles/styles.css` CSS variables:

```css
:root {
    --primary: #0072C6;      /* Sky Blue */
    --secondary: #00A4E4;    /* Light Blue */
    --success: #00C851;      /* Green */
    --danger: #DC3545;       /* Red */
    --warning: #FFC107;      /* Yellow */
    --dark: #1a1a2e;         /* Almost Black */
    --light: #f8f9fa;        /* Off White */
}
```

Change these to match your brand colors.

### Passing Score Threshold

In `scripts/quiz-engine.js` and `scripts/call-simulations.js`, find:

```javascript
const passed = percentage >= 70;
```

Change `70` to your desired passing percentage.

### Timer Settings

Adjust time limits in `scripts/quiz-engine.js`:

```javascript
startTime: Date.now()  // Tracks quiz start time
```

Currently tracks but doesn't enforce. Add time limits by checking elapsed time before allowing submission.

### Flashcard Order

To randomize flashcards, uncomment in `scripts/flashcards.js`:

```javascript
// shuffleFlashcards(container);  // Uncomment to randomize
```

### PDF Styling

Edit PDF appearance in `scripts/pdf-generator.js`:

```javascript
doc.setFontSize(16);        // Header size
doc.setFontSize(12);        // Body size
const margin = 10;          // Page margins
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. Content Not Loading

**Symptoms:**
- "Loading lesson content..." never disappears
- Flashcards don't appear
- Quizzes show "No quiz available"

**Causes:**
- JSON file not loading (CORS error)
- Not running from a web server
- Typo in data.json

**Solutions:**
1. Check browser console (F12) for errors
2. Ensure running on local server (not `file://`)
3. Validate JSON syntax at [jsonlint.com](https://jsonlint.com)
4. Verify file path to `data/data.json` is correct

#### 2. Modal Not Opening

**Symptoms:**
- Clicking "View Full Lesson" does nothing
- Modal appears but shows no content

**Causes:**
- JavaScript error in modal logic
- Content not in data.json
- Topic key mismatch

**Solutions:**
1. Check console for errors
2. Verify topic key in HTML matches key in data.json
3. Ensure `openLessonModal()` function exists in script.js
4. Check modal element IDs match

#### 3. Quiz Not Advancing

**Symptoms:**
- Can't submit answer
- Stuck on one question
- "Next" button doesn't work

**Causes:**
- Missing answer selection
- JavaScript error in quiz-engine.js
- Malformed quiz data

**Solutions:**
1. Check console for errors
2. Verify quiz data structure matches expected format
3. Ensure radio buttons have unique IDs
4. Test with minimal quiz (1-2 questions)

#### 4. PDF Not Generating

**Symptoms:**
- "Download PDF" button does nothing
- Console error about jsPDF

**Causes:**
- jsPDF library not loaded
- CDN unavailable
- JavaScript error in pdf-generator.js

**Solutions:**
1. Check if jsPDF loads: `console.log(window.jspdf)`
2. Verify CDN link in index.html:
   ```html
   <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
   ```
3. Check network tab for failed requests
4. Test with simpler PDF generation first

#### 5. Simulation Not Branching

**Symptoms:**
- Simulation gets stuck after first response
- All paths lead to same result
- Missing steps

**Causes:**
- Incorrect `next` step IDs
- Missing step in simulation data
- Logic error in call-simulations.js

**Solutions:**
1. Verify all `next` IDs exist as step `id` values
2. Ensure last step has no `options` array (endpoint)
3. Check simulation structure in data.json
4. Test with linear simulation first (no branching)

#### 6. Progress Not Saving

**Symptoms:**
- Progress resets on refresh
- Completed sections not marked

**Causes:**
- localStorage disabled/full
- Browser privacy mode
- Function not called on completion

**Solutions:**
1. Check localStorage availability:
   ```javascript
   console.log(window.localStorage);
   ```
2. Disable private/incognito mode
3. Clear localStorage if full:
   ```javascript
   localStorage.clear();
   ```
4. Verify `markSectionComplete()` is called

---

## 🚀 Future Enhancements

### Potential Features to Add

1. **User Authentication**
   - Track individual user progress
   - Supervisor dashboard
   - User management

2. **Backend Integration**
   - Save progress to database
   - Generate aggregate reports
   - Real-time progress monitoring

3. **Advanced Analytics**
   - Time spent per section
   - Common wrong answers
   - Success rate tracking
   - Learning curve visualization

4. **Gamification**
   - Badges for completion
   - Leaderboards
   - Streaks and achievements
   - Unlock advanced lessons

5. **Content Management**
   - Admin panel for editing lessons
   - Version control for content
   - A/B testing different approaches

6. **Accessibility**
   - Screen reader optimization
   - Keyboard navigation improvements
   - High contrast mode
   - Text-to-speech for lessons

7. **Mobile App**
   - Native iOS/Android apps
   - Offline lesson access
   - Push notifications for practice

8. **Social Features**
   - Peer comparison
   - Study groups
   - Discussion forums
   - Share results

---

## 📄 License

This training platform is proprietary to Sky UK. All content, including lesson materials, quizzes, and simulations, is confidential and intended for internal training purposes only.

**Unauthorized distribution, reproduction, or use outside of Sky UK training programs is prohibited.**

---

## 🙋 Support

For technical issues or content questions:

- **Technical Issues:** Contact IT Support
- **Content Questions:** Contact Training Department
- **Feature Requests:** Submit via internal feedback portal

---

## 📝 Version History

- **v1.0.0** - Initial release with 7 core modules
  - Billing & Pricing Issues
  - Contract & Cancellation
  - Broadband Technical
  - Angry Customer Handling
  - Ethical Upselling
  - ADHD Workflow System
  - Master Cheat Sheet

---

**Built with ❤️ for Sky UK Customer Support Teams**



# 🔍 Project Analysis & Completion Plan

## 📊 Current State Assessment

### ✅ What's Already Complete:
1. **HTML Structure** (`index.html`) - Full layout with all sections
2. **CSS Styling** (`styles/styles.css`) - Complete responsive design
3. **JavaScript Modules:**
   - `script.js` - Main app controller
   - `flashcards.js` - Flashcard functionality
   - `quiz-engine.js` - Quiz system
   - `call-simulations.js` - Simulation branching
   - `pdf-generator.js` - PDF export
4. **Data Structure** (`data/data.json`) - Lesson content with placeholders
5. **Documentation** - All markdown lesson files in `assets/docs/lessons/`
6. **README.md** - Complete project documentation

---

## ❌ Missing Pieces & Issues Found

### 1. **CRITICAL: Duplicate "question" key in data.json**
**Location:** `data/data.json` → billing quiz → question index 1

```json
{
  "question": "What should you NOT say in billing complaints?",
  "question": "What is a common root cause of billing issues?",  // DUPLICATE KEY
  ...
}
```

**Fix:** Remove duplicate, keep only one question per object.

---

### 2. **CRITICAL: Malformed JSON in contract quiz**
**Location:** `data/data.json` → contract quiz → question index 2

```json
{
  "question": "What if in contract?",
  "options": "No fee", "Early termination fee", "Free cancel", "Ignore"],  // MISSING OPENING BRACKET
  ...
}
```

**Fix:** Should be `"options": ["No fee", "Early termination fee", "Free cancel", "Ignore"]`

---

### 3. **Data Issue: Inconsistent quiz question format**
**Location:** contract quiz → question index 4

```json
{
  "question": "Memory shortcut for success?",
  "answer": "ASK → CHECK → OFFER → PROCESS → CONFIRM",  // WRONG KEY
  "options": ["Yes", "No", "Maybe", "Always"],
  ...
}
```

**Fix:** Remove `"answer"` key (not part of quiz schema). Question text doesn't match options.

---

### 4. **Missing: Full lesson content in data.json**
**Issue:** The `content` field contains placeholder comments instead of actual HTML

```json
"content": "<h2>Billing & Pricing Issues - Complete Agent Guide</h2><h3>ROOT CAUSE ANALYSIS</h3><p>Why This Happens: System Issues, Sales Tactics, etc.</p><!-- Full content from billing_issues_guide.md as HTML, summarized for brevity -->"
```

**Fix:** Convert all markdown files to HTML and populate `content` fields

---

### 5. **Unused File: `data/lessons.json`**
**Issue:** File exists but has incomplete structure and is never loaded by the app

**Fix:** Either delete it or decide if it should replace `data.json`

---

### 6. **Missing: Error boundaries in JavaScript**
**Issue:** If data loading fails, app shows generic error without helpful details

**Fix:** Add more specific error handling in `script.js`

---

### 7. **Simulation bug: Property name mismatch**
**Location:** `call-simulations.js` → `submitSimulationResponse()`

```javascript
state.conversation.push({
    customer: step.customer,
    userResponse: choice.text,  // ✓ Correct
    feedback: choice.feedback,
    correct: choice.correct,
    points: choice.points || 0
});
```

But in PDF generation (`pdf-generator.js`):

```javascript
const userText = `Your Response: ${step.user}`;  // ❌ WRONG - should be `userResponse`
```

**Fix:** Change `step.user` to `step.userResponse` in `generateSimulationPDF()`

---

## 🔧 Step-by-Step Completion Plan

### **PHASE 1: Fix Critical JSON Errors** (5 minutes)

#### Step 1.1: Fix duplicate question in billing quiz
```json
{
  "question": "What should you NOT say in billing complaints?",
  "options": ["It's policy", "I'll fix this", "You're right", "Let me check"],
  "correct": "a",
  "explanation": "Avoid blaming policy.",
  "whyWrong": {"b": "Good ownership", "c": "Validation", "d": "Investigation"},
  "tip": "Take ownership."
}
```

#### Step 1.2: Fix malformed options array in contract quiz
```json
{
  "question": "What if in contract?",
  "options": ["No fee", "Early termination fee", "Free cancel", "Ignore"],
  "correct": "b",
  "explanation": "Calculate fees.",
  "whyWrong": {"a": "Wrong", "c": "Not always", "d": "Unprofessional"},
  "tip": "Be transparent."
}
```

#### Step 1.3: Fix inconsistent question in contract quiz
```json
{
  "question": "What is the memory shortcut for cancellation flow?",
  "options": ["ASK → CHECK → OFFER → PROCESS → CONFIRM", "Random steps", "No pattern", "Transfer always"],
  "correct": "a",
  "explanation": "Follow the systematic 5-step flow.",
  "whyWrong": {"b": "Wrong", "c": "Not helpful", "d": "Bad practice"},
  "tip": "Use the acronym ACOPC."
}
```

---

### **PHASE 2: Convert Markdown Lesson Content to HTML** (30-60 minutes)

#### Step 2.1: Create conversion script (or do manually)

**Option A: Manual Conversion**
Use online tool: https://markdowntohtml.com/

**Option B: Node.js Script**
```bash
npm install marked
```

Create `convert-lessons.js`:
```javascript
const fs = require('fs');
const marked = require('marked');

const lessons = [
  'billing_issues_guide',
  'contract_cancellation_guide',
  'broadband_technical_guide',
  'angry_customer_handling',
  'upselling_guide',
  'adhd_workflow_system',
  'master_cheat_sheet'
];

lessons.forEach(lesson => {
  const markdown = fs.readFileSync(`assets/docs/lessons/${lesson}.md`, 'utf8');
  const html = marked.parse(markdown);
  
  // Save to a temporary file for copying
  fs.writeFileSync(`temp/${lesson}.html`, html);
  console.log(`Converted ${lesson}`);
});
```

#### Step 2.2: Update data.json with full HTML content

Replace each `content` field with the converted HTML.

---

### **PHASE 3: Fix JavaScript Bugs** (10 minutes)

#### Step 3.1: Fix simulation PDF property name
**File:** `scripts/pdf-generator.js`

**Line 103:** Change:
```javascript
const userText = `Your Response: ${step.user}`;
```

To:
```javascript
const userText = `Your Response: ${step.userResponse}`;
```

#### Step 3.2: Add better error handling
**File:** `scripts/script.js`

Replace `catch` block (line 22):
```javascript
} catch (error) {
    console.error('Error initializing app:', error);
    showError(`Failed to load training content: ${error.message}. Please check that you're running from a local server.`);
}
```

#### Step 3.3: Validate JSON on load
**File:** `scripts/script.js`

Add validation after fetching (line 17):
```javascript
appData = await response.json();

// Validate data structure
if (!appData.lessons || typeof appData.lessons !== 'object') {
    throw new Error('Invalid data structure: missing lessons object');
}

window.lessons = appData.lessons;
```

---

### **PHASE 4: Clean Up Project** (5 minutes)

#### Step 4.1: Delete unused file
```bash
rm data/lessons.json
```

Or rename it to `lessons.json.backup` if you want to keep it.

#### Step 4.2: Create `.gitignore` (if not exists)
```
node_modules/
.DS_Store
temp/
*.backup
.vscode/
```

---

### **PHASE 5: Testing Checklist** (15 minutes)

#### Test 1: JSON Validation
```bash
# Use online validator: https://jsonlint.com/
# Or command line:
python -m json.tool data/data.json > /dev/null
```

#### Test 2: Page Load
- [ ] Start local server
- [ ] Open `http://localhost:8000`
- [ ] Check browser console for errors
- [ ] Verify no "Failed to load" messages

#### Test 3: Navigation
- [ ] Click each navigation link
- [ ] Verify correct section displays
- [ ] Check hash updates in URL

#### Test 4: Flashcards
- [ ] Click flashcard in each section
- [ ] Verify flip animation works
- [ ] Check front/back content displays

#### Test 5: Quizzes
- [ ] Start quiz in each section
- [ ] Answer all questions
- [ ] Verify feedback appears
- [ ] Check results screen
- [ ] Test "Retake Quiz" button
- [ ] Test PDF download

#### Test 6: Call Simulations
- [ ] Start simulation in sections that have them
- [ ] Select each response option
- [ ] Verify branching works correctly
- [ ] Check final results
- [ ] Test PDF download

#### Test 7: Modal
- [ ] Click "View Full Lesson" in each section
- [ ] Verify modal opens with content
- [ ] Test close button
- [ ] Test clicking outside modal
- [ ] Verify modal content is scrollable

#### Test 8: Progress Tracking
- [ ] Complete a quiz (score ≥70%)
- [ ] Verify progress percentage updates
- [ ] Refresh page
- [ ] Verify progress persists

---

## 📝 Complete Fixed data.json

Here's the corrected version of the problematic sections:---

## 🚀 Final Action Items

### Immediate (Do First):
1. ✅ **Fix JSON errors** - Use the corrected version above
2. ✅ **Fix PDF bug** - Change `step.user` to `step.userResponse`
3. ✅ **Delete or rename** `data/lessons.json`
4. ✅ **Test JSON validity** - Use jsonlint.com

### Short-term (Next):
5. ⏳ **Convert markdown to HTML** - Populate `content` fields fully
6. ⏳ **Add complete lesson content** for all 7 modules
7. ⏳ **Test all features** - Use checklist above

### Optional (Enhancements):
8. 💡 Add loading spinner while fetching data
9. 💡 Add "Skip to Results" option in quizzes
10. 💡 Add dark mode toggle
11. 💡 Add print-friendly styles for lessons

---

## 📦 Quick Start After Fixes

```bash
# 1. Validate JSON
python -m json.tool data/data.json > /dev/null

# 2. Start server
python -m http.server 8000

# 3. Open browser
open http://localhost:8000

# 4. Check console for errors (F12)
```

---

## ✅ Success Criteria

Your project is **COMPLETE** when:
- [ ] JSON validates without errors
- [ ] All pages load without console errors
- [ ] All 7 sections display content
- [ ] Flashcards flip correctly
- [ ] Quizzes show questions and accept answers
- [ ] Simulations branch correctly
- [ ] PDFs generate and download
- [ ] Modal opens with full lesson content
- [ ] Progress persists across refreshes

---

**You're 95% there! Just fix the JSON bugs and you're ready to launch! 🎉**