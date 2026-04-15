// ========== STATE ==========
const state = {
  cameraActive: false,
  stream: null,
  apiKey: '',
  provider: 'openai',
  language: 'pt',
  detailLevel: 'detailed',
  autoScan: false,
  autoScanInterval: 5,
  autoScanTimer: null,
  history: [],
  isAnalyzing: false,
  darkMode: true
};

// ========== DOM REFS ==========
const $ = id => document.getElementById(id);

const els = {
  provider: $('provider'),
  language: $('language'),
  detailLevel: $('detailLevel'),
  themeToggle: $('themeToggle'),
  themeIcon: $('themeIcon'),
  themeText: $('themeText'),
  videoFeed: $('videoFeed'),
  cameraPlaceholder: $('cameraPlaceholder'),
  cameraContainer: $('cameraContainer'),
  scannerOverlay: $('scannerOverlay'),
  loadingOverlay: $('loadingOverlay'),
  loadingText: $('loadingText'),
  btnToggleCamera: $('btnToggleCamera'),
  cameraBtnIcon: $('cameraBtnIcon'),
  cameraBtnText: $('cameraBtnText'),
  btnIdentify: $('btnIdentify'),
  identifyBtnText: $('identifyBtnText'),
  autoScanToggle: $('autoScanToggle'),
  autoScanLabel: $('autoScanLabel'),
  intervalSlider: $('intervalSlider'),
  intervalValue: $('intervalValue'),
  statusDot: $('statusDot'),
  statusText: $('statusText'),
  placeholderText: $('placeholderText'),
  resultEmpty: $('resultEmpty'),
  resultContent: $('resultContent'),
  resultThumbnail: $('resultThumbnail'),
  resultName: $('resultName'),
  resultCategory: $('resultCategory'),
  resultConfidence: $('resultConfidence'),
  resultColor: $('resultColor'),
  resultType: $('resultType'),
  resultMaterial: $('resultMaterial'),
  resultCondition: $('resultCondition'),
  resultDescription: $('resultDescription'),
  confidenceBarFill: $('confidenceBarFill'),
  historyList: $('historyList'),
  historyEmpty: $('historyEmpty'),
  historyCount: $('historyCount'),
  canvas: $('captureCanvas'),
  toastContainer: $('toastContainer')
};

// ========== TOAST ==========
function showToast(message, type = 'error') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// ========== THEME ==========
function updateTheme() {
  if (state.darkMode) {
    document.body.classList.remove('light-mode');
    els.themeIcon.textContent = '🌙';
    els.themeText.textContent = 'Dark';
  } else {
    document.body.classList.add('light-mode');
    els.themeIcon.textContent = '☀️';
    els.themeText.textContent = 'Light';
  }
}

els.themeToggle.addEventListener('click', () => {
  state.darkMode = !state.darkMode;
  updateTheme();
});

// ========== SETTINGS BINDINGS ==========
els.provider.addEventListener('change', e => { state.provider = e.target.value; });
els.language.addEventListener('change', e => { state.language = e.target.value; updateLabels(); });
els.detailLevel.addEventListener('change', e => { state.detailLevel = e.target.value; });

// ========== LABELS (i18n) ==========
const labels = {
  pt: {
    category: 'Categoria', confidence: 'Confiança', color: 'Cor',
    type: 'Tipo', material: 'Material', condition: 'Estado',
    placeholder: 'Clique em "Iniciar Câmera" para começar',
    empty: 'Capture uma imagem para identificar um produto.<br>Os resultados aparecerão aqui.',
    analyzing: 'Analisando produto...',
    ready: 'Pronto',
    cameraOn: 'Câmera ativa',
    cameraOff: 'Câmera desligada',
    scanning: 'Escaneando...',
    historyEmpty: 'Nenhuma identificação ainda.',
    autoScan: 'Auto-scan',
    newItem: 'Novo item',
    usedItem: 'Usado',
    unknownItem: 'Indeterminado',
    high: 'Alta', medium: 'Média', low: 'Baixa',
    noApiKey: 'Insira sua API Key antes de identificar.',
    cameraError: 'Erro na câmera: ',
    apiError: 'Erro na API: '
  },
  en: {
    category: 'Category', confidence: 'Confidence', color: 'Color',
    type: 'Type', material: 'Material', condition: 'Condition',
    placeholder: 'Click "Start Camera" to begin',
    empty: 'Capture an image to identify a product.<br>Results will appear here.',
    analyzing: 'Analyzing product...',
    ready: 'Ready',
    cameraOn: 'Camera active',
    cameraOff: 'Camera off',
    scanning: 'Scanning...',
    historyEmpty: 'No identifications yet.',
    autoScan: 'Auto-scan',
    newItem: 'New',
    usedItem: 'Used',
    unknownItem: 'Unknown',
    high: 'High', medium: 'Medium', low: 'Low',
    noApiKey: 'Please enter your API Key before identifying.',
    cameraError: 'Camera error: ',
    apiError: 'API Error: '
  }
};

function t(key) { return labels[state.language][key] || key; }

function updateLabels() {
  $('labelCategory').textContent = t('category');
  $('labelConfidence').textContent = t('confidence');
  $('labelColor').textContent = t('color');
  $('labelType').textContent = t('type');
  $('labelMaterial').textContent = t('material');
  $('labelCondition').textContent = t('condition');
  els.placeholderText.textContent = t('placeholder');
  $('emptyText').innerHTML = t('empty');
  els.loadingText.textContent = t('analyzing');
  els.autoScanLabel.textContent = t('autoScan');
  if (!state.cameraActive) setStatus(t('ready'), '');
  $('historyEmpty').textContent = t('historyEmpty');
}

// ========== CAMERA ==========
async function toggleCamera() {
  if (state.cameraActive) {
    stopCamera();
  } else {
    await startCamera();
  }
}

async function startCamera() {
  try {
    // Check if mediaDevices is supported
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('WebRTC is not supported in this browser or the page is not served over HTTPS/localhost');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    state.stream = stream;
    els.videoFeed.srcObject = stream;
    els.videoFeed.classList.add('active');
    els.cameraPlaceholder.style.display = 'none';
    state.cameraActive = true;
    els.cameraBtnIcon.textContent = '⏹';
    els.cameraBtnText.textContent = 'Stop Camera';
    els.btnIdentify.disabled = false;
    setStatus(t('cameraOn'), 'active');
  } catch (err) {
    setStatus(t('cameraError') + err.message, 'error');
    showToast(t('cameraError') + err.message, 'error');
  }
}

function stopCamera() {
  if (state.stream) {
    state.stream.getTracks().forEach(t => t.stop());
    state.stream = null;
  }
  els.videoFeed.classList.remove('active');
  els.videoFeed.srcObject = null;
  els.cameraPlaceholder.style.display = '';
  state.cameraActive = false;
  els.cameraBtnIcon.textContent = '▶';
  els.cameraBtnText.textContent = 'Start Camera';
  els.btnIdentify.disabled = true;
  setStatus(t('cameraOff'), '');
  stopAutoScan();
}

els.btnToggleCamera.addEventListener('click', toggleCamera);

// ========== CAPTURE ==========
function captureFrame() {
  const video = els.videoFeed;
  const canvas = els.canvas;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.85);
}

// ========== IDENTIFY ==========
async function identifyProduct() {
  if (!state.cameraActive || state.isAnalyzing) return;

  state.isAnalyzing = true;
  els.btnIdentify.disabled = true;

  // Show scanner
  els.scannerOverlay.classList.add('active');
  setStatus(t('scanning'), 'scanning');

  // Brief scan animation
  await sleep(1200);

  // Capture
  const base64Image = captureFrame();
  els.scannerOverlay.classList.remove('active');

  // Show loading
  els.loadingOverlay.classList.add('active');
  els.loadingText.textContent = t('analyzing');

  try {
    const result = await callVisionAPI(base64Image);
    displayResult(result, base64Image);
    addToHistory(result, base64Image);
    showToast('Product identified successfully!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
    setStatus(err.message, 'error');
  } finally {
    els.loadingOverlay.classList.remove('active');
    state.isAnalyzing = false;
    els.btnIdentify.disabled = false;
    if (state.cameraActive && !state.isAnalyzing) setStatus(t('cameraOn'), 'active');
  }
}

els.btnIdentify.addEventListener('click', identifyProduct);

// ========== VISION API ==========
async function callVisionAPI(base64Image) {
  try {
    // Call local proxy server instead of OpenAI directly
    const response = await fetch('http://localhost:3000/api/vision', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        base64Image,
        provider: state.provider,
        detailLevel: state.detailLevel,
        language: state.language
      })
    });

    if (!response.ok) {
      let errorMsg = `HTTP ${response.status}`;
      try {
        const errData = await response.json();
        errorMsg = errData.error || errorMsg;
      } catch {}
      throw new Error(`${t('apiError')}${errorMsg}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(`${t('apiError')}${result.error || 'Unknown error'}`);
    }

    return result.data;
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(`${t('apiError')}Cannot connect to proxy server. Make sure the server is running on http://localhost:3000`);
    }
    throw error;
  }
}

// ========== DISPLAY RESULT ==========
function displayResult(data, thumbnailBase64) {
  els.resultEmpty.style.display = 'none';
  els.resultContent.classList.add('active');

  els.resultThumbnail.src = thumbnailBase64;
  els.resultName.textContent = data.name || '—';
  els.resultCategory.textContent = data.category || '—';
  els.resultColor.textContent = data.color || '—';
  els.resultType.textContent = data.type || '—';
  els.resultMaterial.textContent = data.material || '—';

  const conditionRaw = data.condition || '—';
  els.resultCondition.textContent = conditionRaw;

  const confidenceRaw = data.confidence || '—';
  const confidencePct = data.confidence_pct || 0;
  els.resultConfidence.textContent = `${confidenceRaw} (${confidencePct}%)`;
  els.confidenceBarFill.style.width = `${confidencePct}%`;

  els.resultDescription.textContent = data.description || '';

  // Color the confidence bar based on percentage
  if (confidencePct >= 70) {
    els.confidenceBarFill.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
  } else if (confidencePct >= 40) {
    els.confidenceBarFill.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
  } else {
    els.confidenceBarFill.style.background = 'linear-gradient(90deg, #ef4444, #f87171)';
  }
}

// ========== HISTORY ==========
function addToHistory(data, thumbnail) {
  const item = {
    name: data.name || 'Unknown',
    category: data.category || '—',
    time: new Date().toLocaleTimeString(),
    thumbnail,
    data
  };

  state.history.unshift(item);
  if (state.history.length > 20) state.history.pop();
  renderHistory();
}

function renderHistory() {
  els.historyCount.textContent = `${state.history.length}/20`;

  if (state.history.length === 0) {
    els.historyEmpty.style.display = '';
    return;
  }

  els.historyEmpty.style.display = 'none';

  // Remove existing items (not the empty placeholder)
  const existingItems = els.historyList.querySelectorAll('.history-item');
  existingItems.forEach(el => el.remove());

  state.history.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <img class="history-thumb" src="${item.thumbnail}" alt="${item.name}">
      <div class="history-info">
        <div class="history-name">${item.name}</div>
        <div class="history-meta">
          <span>${item.category}</span>
          <span>•</span>
          <span>${item.time}</span>
        </div>
      </div>
    `;
    div.addEventListener('click', () => {
      displayResult(item.data, item.thumbnail);
    });
    els.historyList.appendChild(div);
  });
}

// ========== AUTO-SCAN ==========
els.intervalSlider.addEventListener('input', e => {
  state.autoScanInterval = parseInt(e.target.value);
  els.intervalValue.textContent = `${state.autoScanInterval}s`;
  if (state.autoScan) {
    stopAutoScan();
    startAutoScan();
  }
});

els.autoScanToggle.addEventListener('change', e => {
  state.autoScan = e.target.checked;
  if (state.autoScan) {
    startAutoScan();
  } else {
    stopAutoScan();
  }
});

function startAutoScan() {
  if (!state.cameraActive) {
    els.autoScanToggle.checked = false;
    state.autoScan = false;
    return;
  }
  state.autoScanTimer = setInterval(() => {
    if (state.cameraActive && !state.isAnalyzing) {
      identifyProduct();
    }
  }, state.autoScanInterval * 1000);
}

function stopAutoScan() {
  if (state.autoScanTimer) {
    clearInterval(state.autoScanTimer);
    state.autoScanTimer = null;
  }
  state.autoScan = false;
  els.autoScanToggle.checked = false;
}

// ========== STATUS ==========
function setStatus(text, dotClass) {
  els.statusText.textContent = text;
  els.statusDot.className = 'status-dot';
  if (dotClass) els.statusDot.classList.add(dotClass);
}

// ========== UTILS ==========
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ========== INIT ==========
updateTheme();
updateLabels();
