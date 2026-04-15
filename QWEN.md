# ProductID - AI Product Identification App

## Project Overview

**ProductID** is a single-page web application (SPA) for AI-powered product identification using computer vision. It captures images from a device's camera and sends them to OpenAI's GPT-4o model (via OpenAI API or OpenRouter) for product analysis. The app returns structured product information including name, category, color, type, material, condition, and confidence level.

### Key Features

- **Real-time camera capture** with scanner overlay animation
- **AI-powered product identification** using GPT-4o Vision API
- **Dual API provider support**: OpenAI direct or OpenRouter
- **Bilingual interface**: Portuguese (pt-BR) and English (en)
- **Three detail levels**: Basic, Detailed, Expert
- **Auto-scan mode**: configurable interval-based continuous scanning (3-30s)
- **Identification history**: stores up to 20 recent results with thumbnails
- **Dark/Light theme toggle**
- **Fully responsive design** (desktop, tablet, mobile)

### Technologies

| Category | Stack |
|----------|-------|
| Frontend | Vanilla HTML5, CSS3, JavaScript (ES6+) |
| Fonts | Inter, JetBrains Mono (Google Fonts) |
| AI/Vision | OpenAI GPT-4o / OpenRouter API |
| Camera | WebRTC (`getUserMedia` API) |
| Styling | CSS Variables, CSS Grid, Flexbox, Custom Animations |

---

## File Structure

```
teste-sistema-identificacao/
├── index.html          # Single-file app (HTML + CSS + JS, ~1376 lines)
└── .qwen/
    ├── settings.json   # Qwen Code permissions config
    └── settings.json.orig
```

---

## Building and Running

This is a **zero-build** application — no compilation, bundling, or dependencies required.

### Local Development

Simply open `index.html` in a modern browser:

```bash
# Option 1: Direct file open
# Double-click index.html or drag into browser

# Option 2: Local server (recommended for camera access)
npx serve .
# or
python -m http.server 8000
```

### Requirements

- A modern browser with WebRTC support (Chrome, Firefox, Edge, Safari)
- **HTTPS or localhost** required for camera access (`getUserMedia`)
- Valid **OpenAI API key** or **OpenRouter API key**

---

## Architecture

### Application Structure

The entire app lives in a single `index.html` file organized into sections:

1. **CSS Variables** (lines ~1-47): Theming via CSS custom properties, supports dark/light mode
2. **Component Styles** (lines ~48-650): Header, panels, buttons, camera, scanner overlay, results, history, toasts, auto-scan controls, responsive breakpoints
3. **HTML Structure** (lines ~652-860):
   - Header with logo and theme toggle
   - Left panel: Settings grid, camera viewfinder, controls, auto-scan toggle, status bar
   - Right panel: Results display, identification history
   - Hidden canvas for frame capture
4. **JavaScript Logic** (lines ~862-1376):
   - State management (reactive state object)
   - Camera control (start/stop via `getUserMedia`)
   - Frame capture (video → canvas → base64 JPEG)
   - Vision API integration (OpenAI/OpenRouter REST calls)
   - Result parsing and display
   - History management (in-memory, max 20 items)
   - Auto-scan interval timer
   - i18n label system (pt/en)
   - Toast notification system

### Data Flow

```
Camera → Video Stream → Frame Capture (canvas.toDataURL)
    → Base64 Image → Vision API (POST /chat/completions)
    → JSON Response → Parse → Display Result + Add to History
```

### API Integration

**OpenAI Direct:**
- Endpoint: `https://api.openai.com/v1/chat/completions`
- Model: `gpt-4o`

**OpenRouter:**
- Endpoint: `https://openrouter.ai/api/v1/chat/completions`
- Model: `openai/gpt-4o`
- Additional headers: `HTTP-Referer`, `X-Title`

**System Prompt:** Dynamically constructed based on language and detail level. Instructs the model to return only valid JSON with product fields.

---

## Development Conventions

- **No external dependencies**: All code is vanilla HTML/CSS/JS — no frameworks, no npm packages
- **CSS custom properties**: All colors, spacing, and sizing use CSS variables for easy theming
- **State object**: Centralized application state in a single JS object
- **DOM caching**: All element references cached at initialization via `$()` helper
- **Error handling**: Try/catch on API calls, toast notifications for errors
- **Responsive breakpoints**: 1024px (tablet), 768px (mobile), 480px (small mobile)

### Customization Points

| What to Change | Where |
|----------------|-------|
| Add new product fields | `systemPrompt` in `callVisionAPI()` + result grid in HTML |
| Change models | `model` field in `callVisionAPI()` body |
| Add languages | Extend `labels` object with new language codes |
| Modify scanner animation | `@keyframes scan` in CSS |
| Adjust history limit | `state.history.length > 20` in `addToHistory()` |
| Theme colors | CSS variable definitions in `:root` and `.light-mode` |

---

## Usage

1. **Open the app** in a browser
2. **Enter your API key** (OpenAI or OpenRouter)
3. **Start the camera** by clicking "Start Camera"
4. **Point camera** at a product
5. **Click "Identify Product"** or enable Auto-scan for continuous identification
6. **View results** in the right panel — product name, category, color, type, material, condition, confidence score, and description
7. **Access history** — click any previous result to re-view it
