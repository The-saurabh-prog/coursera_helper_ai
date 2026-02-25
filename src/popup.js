// Popup Script - UI Controller for Coursera Quiz AI Extension

const apiKeyInput = document.getElementById('apiKey');
const toggleApiKeyBtn = document.getElementById('toggleApiKeyVisibility');
const saveApiKeyBtn = document.getElementById('saveApiKey');
const apiKeyStatus = document.getElementById('apiKeyStatus');
const modelSelect = document.getElementById('modelSelect');
const saveModelBtn = document.getElementById('saveModel');
const modelStatus = document.getElementById('modelStatus');
const startQuizBtn = document.getElementById('startQuizBtn');
const stopQuizBtn = document.getElementById('stopQuizBtn');
const quizSection = document.getElementById('quizSection');
const quizStatus = document.getElementById('quizStatus');
const progressContainer = document.getElementById('quizProgress');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

let quizRunning = false;

// Load saved settings on popup open
chrome.storage.sync.get(['nvidiaApiKey', 'selectedModel'], (stored) => {
  if (stored.nvidiaApiKey) {
    apiKeyInput.value = stored.nvidiaApiKey;
    quizSection.style.display = 'block';
  }
  if (stored.selectedModel) {
    modelSelect.value = stored.selectedModel;
  }
});

// Toggle API key visibility
toggleApiKeyBtn.addEventListener('click', () => {
  const isPassword = apiKeyInput.type === 'password';
  apiKeyInput.type = isPassword ? 'text' : 'password';
  toggleApiKeyBtn.textContent = isPassword ? '🙈' : '👁️';
});

// Save API Key
saveApiKeyBtn.addEventListener('click', async () => {
  const apiKey = apiKeyInput.value.trim();
  if (!apiKey) {
    showStatus(apiKeyStatus, 'Please enter an API key', 'error');
    return;
  }
  try {
    if (apiKey.length < 20) {
      showStatus(apiKeyStatus, 'API key seems too short', 'error');
      return;
    }
    await chrome.storage.sync.set({ nvidiaApiKey: apiKey });
    showStatus(apiKeyStatus, '✓ NVIDIA NIM API key saved successfully', 'success');
    quizSection.style.display = 'block';
    setTimeout(() => apiKeyStatus.textContent = '', 2000);
  } catch (error) {
    showStatus(apiKeyStatus, 'Error: ' + error.message, 'error');
  }
});

// Save Model Selection
saveModelBtn.addEventListener('click', async () => {
  const selectedModel = modelSelect.value;
  try {
    await chrome.storage.sync.set({ selectedModel: selectedModel });
    const modelName = selectedModel.split('/')[1];
    showStatus(modelStatus, '✓ Model updated to ' + modelName, 'success');
    setTimeout(() => modelStatus.textContent = '', 2000);
  } catch (error) {
    showStatus(modelStatus, 'Error: ' + error.message, 'error');
  }
});

// Start Quiz Completion
startQuizBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab.url.includes('coursera.org')) {
      showStatus(quizStatus, 'Please open a Coursera quiz page first', 'error');
      return;
    }
    quizRunning = true;
    startQuizBtn.style.display = 'none';
    stopQuizBtn.style.display = 'block';
    progressContainer.style.display = 'block';
    showStatus(quizStatus, 'Starting quiz completion...', 'info');
    await chrome.tabs.sendMessage(tab.id, { action: 'startQuiz' });
    showStatus(quizStatus, 'Quiz completion in progress...', 'info');
  } catch (error) {
    showStatus(quizStatus, 'Error: ' + error.message, 'error');
    resetQuizUI();
  }
});

// Stop Quiz
stopQuizBtn.addEventListener('click', () => {
  quizRunning = false;
  resetQuizUI();
  showStatus(quizStatus, 'Quiz completion stopped', 'info');
});

// Helper function to show status messages
function showStatus(element, message, type = 'info') {
  element.textContent = message;
  element.className = 'status status-' + type;
}

// Reset UI after quiz completion
function resetQuizUI() {
  quizRunning = false;
  startQuizBtn.style.display = 'block';
  stopQuizBtn.style.display = 'none';
  progressContainer.style.display = 'none';
  quizStatus.textContent = '';
}

// Update progress bar
function updateProgress(current, total) {
  const percentage = (current / total) * 100;
  progressFill.style.width = percentage + '%';
  progressText.textContent = 'Progress: ' + current + '/' + total;
}

console.log('✅ Popup script loaded');