# Deployment Guide

## Quick Start

### Option 1: Local Development

**Windows:**
```bash
start index.html
```

**Mac:**
```bash
open index.html
```

**Linux:**
```bash
xdg-open index.html
```

### Option 2: Simple HTTP Server

**Python 3:**
```bash
python -m http.server 8000
```

**Python 2:**
```bash
python -m SimpleHTTPServer 8000
```

**Node.js:**
```bash
npx http-server
```

Then visit: `http://localhost:8000`

## Production Deployment

### Required Files

```
/
├── index.html              (main entry)
├── offline.html            (fallback)
├── manifest.json           (PWA)
├── service-worker.js       (caching)
├── DEPLOYMENT.md          (this file)
├── README.md              (documentation)
├── data/
│   └── data.json          (lesson content)
├── styles/
│   └── styles.css         (stylesheet)
├── scripts/
│   ├── script.js
│   ├── flashcards.js
│   ├── quiz-engine.js
│   ├── pdf-generator.js
│   └── call-simulations.js
└── images/                (optional)
    ├── favicon.ico
    ├── apple-touch-icon.png
    ├── icon-192.png
    ├── icon-512.png
    └── og-image.png
```

### Deployment Steps

#### 1. Web Server Configuration

Copy all files to web root and ensure MIME types are correct:

```
.json     → application/json
.js       → application/javascript
.css      → text/css
.html     → text/html
```

#### 2. HTTPS Configuration (Required for Service Worker)

**Nginx Example:**
```nginx
server {
    listen 443 ssl;
    server_name training.sky.co.uk;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /var/www/training;
    
    # Cache manifest
    location ~* \.json$ {
        expires 1h;
        add_header Cache-Control "public, must-revalidate";
    }
    
    # Cache assets
    location ~* \.(js|css|png|jpg)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 3. Content Security Policy

Add to `index.html` head:
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' https://cdnjs.cloudflare.com; 
               style-src 'self' 'unsafe-inline'; 
               img-src 'self' data:; 
               font-src 'self'; 
               connect-src 'self'">
```

#### 4. Gzip Compression

```nginx
gzip on;
gzip_types text/plain text/css text/javascript 
           application/json application/javascript;
gzip_min_length 1000;
```

### Hosting Platforms

#### Netlify

Create `netlify.toml`:
```toml
[build]
  command = "# No build needed"
  publish = "."

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Vercel

Create `vercel.json`:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

#### GitHub Pages

```bash
mkdir docs
cp -r * docs/
git add docs/
git commit -m "Deploy training platform"
git push
```

Then enable GitHub Pages in repository settings to publish from `/docs` folder.

### Testing Pre-Deployment

#### Functionality Tests
- [ ] Visit each section (billing, contract, broadband, angry)
- [ ] Verify flashcards flip and shuffle
- [ ] Complete a full quiz
- [ ] Attempt a simulation
- [ ] Download PDF report
- [ ] Export progress
- [ ] Check mobile responsiveness

#### Offline Tests
- Open DevTools (F12)
- Go to Application → Service Workers
- Check "Offline" box
- Verify basic functionality works
- Check Application → Cache Storage

#### Security Tests
- [ ] Verify HTTPS is enforced
- [ ] Check CSP headers in DevTools
- [ ] Test XSS protection (try injecting HTML in flashcards)
- [ ] Verify no sensitive data in logs
- [ ] Check CORS configuration

#### Accessibility Tests
- [ ] Test with screen reader (NVDA/JAWS)
- [ ] Full keyboard navigation
- [ ] Check color contrast (WCAG AA minimum)
- [ ] Verify ARIA labels present
- [ ] Test with reduced motion enabled

### Troubleshooting

#### Service Worker Not Registering

```javascript
// Check in browser console
// Issues to check:
// 1. HTTPS enabled?
// 2. Correct file path?
// 3. Valid JavaScript syntax?

// Clear and retry:
// 1. Ctrl+Shift+Delete to clear cache
// 2. DevTools → Application → Clear all
// 3. Unregister old SWs in DevTools
```

#### Data Not Loading

```javascript
// Check:
// 1. data/data.json path is correct
// 2. CORS headers are set
// 3. Browser console for 404 errors
// 4. Network tab shows request
// 5. Response is valid JSON

// Test with:
fetch('data/data.json')
  .then(r => r.json())
  .then(d => console.log(d))
  .catch(e => console.error(e))
```

#### Offline Mode Not Working

Check:
1. Service Worker registered in Application tab
2. Cache Storage contains assets
3. offline.html file exists
4. DevTools Offline mode enabled
5. Service Worker status is "activated"

### Monitoring

#### Error Tracking
Set up error logging service (e.g., Sentry):
```javascript
window.addEventListener('error', (e) => {
    // Log to monitoring service
});
```

#### Performance Monitoring
```javascript
const perfData = window.performance.timing;
const loadTime = perfData.loadEventEnd - perfData.navigationStart;
console.log('Page Load: ' + loadTime + 'ms');
```

#### User Analytics
Track:
- Module completion rates
- Time spent per section
- Quiz pass rates
- Common error patterns
- Feature usage

### Rollback Plan

1. Keep previous version backed up
2. Monitor error logs for 1 hour post-deployment
3. If critical issues found, revert immediately
4. Update data.json separately from code

### Support

For deployment help:
- See README.md for feature overview
- Check browser DevTools for errors
- Verify Service Worker in Application tab
- Use Network tab to diagnose loading issues
- Review DEPLOYMENT.md troubleshooting section
