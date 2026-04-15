// ========== BACKEND PROXY SERVER ==========
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Large limit for base64 images

// Store API key from environment
const API_KEY = process.env.OPENAI_API_KEY;

if (!API_KEY) {
  console.error('⚠️  ERROR: OPENAI_API_KEY not found in .env file');
  process.exit(1);
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'ProductID proxy server is running' });
});

// Vision API proxy endpoint
app.post('/api/vision', async (req, res) => {
  try {
    const { base64Image, provider, detailLevel, language } = req.body;

    if (!base64Image) {
      return res.status(400).json({ error: 'base64Image is required' });
    }

    // Build system prompt (same logic as frontend)
    const isPT = language === 'pt';
    const langName = isPT ? 'português brasileiro' : 'English';
    const langPrefix = isPT
      ? 'Responda APENAS com JSON válido em'
      : 'Respond ONLY with valid JSON in';

    let systemPrompt = `${langPrefix} ${langName}.
You are a product identification expert. Analyze the image and identify the product being shown.
Return ONLY a valid JSON object with the following fields:
- name: full product name (e.g., "Blue Jeans", "Green T-Shirt")
- category: product category (e.g., "Clothing", "Electronics", "Footwear")
- color: main color(s)
- type: specific type
- material: apparent material
- condition: "New" / "Used" / "Unknown"
- confidence: "High" / "Medium" / "Low"
- confidence_pct: number 0-100
- description: 1-2 sentence description

Do NOT include any text outside the JSON. Do NOT use markdown code blocks. Return ONLY the raw JSON object.`;

    if (detailLevel === 'expert') {
      systemPrompt += `
Be extremely thorough. Consider brand logos, stitching patterns, fabric quality, wear patterns, and any visible tags or labels. Provide the most precise identification possible.`;
    } else if (detailLevel === 'basic') {
      systemPrompt += `
Keep it simple and concise.`;
    }

    // Determine model and endpoint
    const isOpenRouter = provider === 'openrouter';
    const model = isOpenRouter ? 'openai/gpt-4o' : 'gpt-4o';
    const endpoint = isOpenRouter
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';

    // Build request body
    const body = {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Identify this product:' },
            { type: 'image_url', image_url: { url: base64Image, detail: 'high' } }
          ]
        }
      ],
      max_tokens: 512,
      temperature: 0.3
    };

    // Build headers
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    };

    if (isOpenRouter) {
      headers['HTTP-Referer'] = 'http://localhost:3000';
      headers['X-Title'] = 'ProductID App';
    }

    // Make API request
    const apiResponse = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });

    if (!apiResponse.ok) {
      let errorMsg = `HTTP ${apiResponse.status}`;
      try {
        const errData = await apiResponse.json();
        errorMsg = errData.error?.message || errData.message || errorMsg;
      } catch {}
      throw new Error(errorMsg);
    }

    const data = await apiResponse.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response from API');
    }

    // Parse JSON from response
    let parsed;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseErr) {
      throw new Error(`Invalid JSON response: ${parseErr.message}`);
    }

    // Return successful result
    res.json({ success: true, data: parsed });

  } catch (error) {
    console.error('Vision API error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ ProductID proxy server running on http://localhost:${PORT}`);
  console.log(`🔒 API key loaded from .env file (secure)`);
});
