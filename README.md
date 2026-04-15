# ProductID - AI Product Identification App (Secure Architecture)

## 🎯 Overview

ProductID is a single-page web application (SPA) for AI-powered product identification using computer vision. This version uses a **secure backend proxy architecture** to protect API keys.

---

## 🔒 Security Improvements

### Before (Insecure):
- API key stored in browser
- Direct API calls to OpenAI from frontend
- API key exposed in network traffic

### After (Secure):
- **API key stored in `.env` file** on server
- **Backend proxy handles all API calls**
- **Frontend never sees the API key**
- **`.env` file ignored by git**

---

## 📁 Project Structure

```
teste-sistema-identificacao/
├── index.html          # Frontend SPA
├── style.css           # Styles
├── script.js           # Frontend JavaScript
├── server.js           # Backend proxy server (NEW)
├── package.json        # Node.js dependencies
├── .env                # API key storage (gitignored)
├── .gitignore          # Prevents committing sensitive files
└── README.md           # This file
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js and npm installed
- Modern web browser with WebRTC support
- Valid OpenAI API key (already configured in `.env`)

### Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### Running the App

**Step 1: Start the backend proxy server**

```bash
npm start
```

The server will start on `http://localhost:3000`

**Step 2: Open the frontend**

Open `index.html` in your browser:

```bash
# Option 1: Direct file open
# Double-click index.html or drag into browser

# Option 2: Using a local server (recommended)
npx serve .
# or
python -m http.server 8000
```

---

## 🔧 How It Works

### Architecture Flow

```
Browser (index.html)
    ↓
Frontend (script.js)
    ↓ HTTP POST to /api/vision
Backend Proxy (server.js)
    ↓ Reads API key from .env
    ↓ Adds API key to request
    ↓ Forwards to OpenAI/OpenRouter
OpenAI API
    ↓ Response
Backend Proxy
    ↓ Returns parsed result
Frontend
    ↓ Displays product identification
```

### Key Features

1. **Secure API Key Storage**
   - Key stored in `.env` file (never in browser)
   - Server reads key once at startup
   - Frontend has zero access to the key

2. **Proxy Server** (`server.js`)
   - Express.js server on port 3000
   - Endpoint: `POST /api/vision`
   - Handles all OpenAI/OpenRouter API calls
   - Supports both OpenAI direct and OpenRouter providers

3. **Frontend Updates**
   - Removed API key input field
   - All API calls go to `http://localhost:3000/api/vision`
   - Cleaner UI without API key management

---

## ⚙️ Configuration

### Environment Variables (`.env`)

```env
# OpenAI API Key (required)
OPENAI_API_KEY=your-api-key-here

# Server port (optional, defaults to 3000)
PORT=3000
```

### Provider Selection

You can still choose between providers in the UI:
- **OpenAI**: Direct API call to `api.openai.com`
- **OpenRouter**: API call via `openrouter.ai`

Both are handled securely by the proxy server.

---

## 🔐 Security Best Practices

1. **Never commit `.env` file**
   - Already added to `.gitignore`
   - Contains your API key

2. **Regenerate your API key**
   - The key you shared in chat may be compromised
   - Generate a new key from OpenAI dashboard

3. **Run on localhost or HTTPS only**
   - Camera access requires secure context
   - Use `localhost` for development

4. **Don't share `.env` files**
   - Treat like passwords
   - Use environment variables in production

---

## 🛠️ Troubleshooting

### "Cannot connect to proxy server"
- Make sure the server is running: `npm start`
- Check that port 3000 is available
- Look for server startup message: `✅ ProductID proxy server running`

### "OPENAI_API_KEY not found in .env file"
- Ensure `.env` file exists in project root
- Check the variable name is exactly `OPENAI_API_KEY`
- No spaces around the `=` sign

### Port already in use
```bash
# Windows: Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /F /PID <PID>
```

---

## 📝 Development

### Modifying the Proxy

The server logic is in `server.js`:
- System prompt construction
- API endpoint selection
- Request/response handling
- Error handling

### Modifying the Frontend

The frontend is in `script.js`:
- `callVisionAPI()` - calls the proxy server
- All other UI logic remains unchanged

---

## 📄 License

MIT License

---

## 🆘 Support

For issues or questions:
1. Check this README
2. Review error messages in browser console
3. Check server terminal output
4. Ensure all dependencies are installed

---

**Built with security in mind** 🔒
