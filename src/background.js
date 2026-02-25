// Background Service Worker - Handles NVIDIA NIM API calls

let nvidiaApiKey = '';
let selectedModel = 'meta/llama-3.1-70b-instruct';

const AVAILABLE_MODELS = {
  'deepseek-ai/deepseek-v3.2': {
    name: 'DeepSeek v3.2 (BEST)',
    description: 'State-of-the-art reasoning, excellent for complex questions',
    tier: 'advanced'
  },
  'qwen/qwen3-next-80b-a3b-thinking': {
    name: 'Qwen 3 Next 80B (Thinking)',
    description: 'Hybrid reasoning, MoE architecture, 119 languages',
    tier: 'advanced'
  },
  'meta/llama-3.1-405b-instruct': {
    name: 'Llama 3.1 405B (Largest)',
    description: '405B parameters, most capable, slower but most accurate',
    tier: 'advanced'
  },
  'meta/llama-3.1-70b-instruct': {
    name: 'Llama 3.1 70B (Recommended)',
    description: 'Best balance of speed & accuracy, solid reasoning',
    tier: 'solid'
  },
  'mistralai/mistral-large': {
    name: 'Mistral Large',
    description: 'Great for general knowledge, fast and reliable',
    tier: 'solid'
  },
  'google/gemma-2-27b-it': {
    name: 'Gemma 2 27B',
    description: 'Good reasoning capability, reliable for quizzes',
    tier: 'solid'
  },
  'meta/llama-3.1-8b-instruct': {
    name: 'Llama 3.1 8B (Current - Too Weak)',
    description: 'Only 8B parameters, weak reasoning, NOT RECOMMENDED',
    tier: 'weak'
  }
};

// Load API key and model on startup
chrome.storage.sync.get(['nvidiaApiKey', 'selectedModel'], (stored) => {
  if (stored.nvidiaApiKey) {
    nvidiaApiKey = stored.nvidiaApiKey;
    console.log('✅ NVIDIA NIM API key loaded from storage');
  } else {
    console.warn('⚠️ No NVIDIA NIM API key found in storage. Please configure it in the extension settings.');
  }
  
  if (stored.selectedModel) {
    selectedModel = stored.selectedModel;
    console.log('✅ Using model: ' + selectedModel);
  }
});

// Listen for storage updates
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync') {
    if (changes.nvidiaApiKey) {
      nvidiaApiKey = changes.nvidiaApiKey.newValue;
      console.log('✅ NVIDIA NIM API key updated from storage');
    }
    if (changes.selectedModel) {
      selectedModel = changes.selectedModel.newValue;
      console.log('✅ Model updated to: ' + selectedModel);
    }
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Received message from content script: ' + request.action);
  
  if (request.action === 'getAnswer') {
    console.log('📝 Processing question: ' + request.question.substring(0, 50) + '...');
    console.log('📋 Options: ' + request.options.join(', '));
    
    getAnswerFromNVIDIA(request.question, request.options)
      .then(answer => {
        console.log('✅ Sending answer back to content script: ' + answer.substring(0, 50) + '...');
        sendResponse({ answer: answer });
      })
      .catch(error => {
        console.error('❌ Error calling NVIDIA NIM API:', error);
        sendResponse({ error: error.message });
      });
    
    return true;
  } else if (request.action === 'setApiKey') {
    chrome.storage.sync.set({ nvidiaApiKey: request.apiKey });
    sendResponse({ status: 'saved' });
    return true;
  } else if (request.action === 'getApiKey') {
    chrome.storage.sync.get('nvidiaApiKey', (stored) => {
      sendResponse({ apiKey: stored.nvidiaApiKey || '' });
    });
    return true;
  } else if (request.action === 'setModel') {
    if (AVAILABLE_MODELS[request.model]) {
      chrome.storage.sync.set({ selectedModel: request.model });
      sendResponse({ status: 'saved', model: request.model });
    } else {
      sendResponse({ status: 'error', message: 'Invalid model' });
    }
    return true;
  } else if (request.action === 'getAvailableModels') {
    sendResponse({ models: AVAILABLE_MODELS, current: selectedModel });
  }
});

// Call NVIDIA NIM API to get quiz answer
async function getAnswerFromNVIDIA(question, options) {
  if (!nvidiaApiKey) {
    throw new Error('NVIDIA NIM API key not configured. Please set it in the extension settings.');
  }
  
  const baseUrl = 'https://integrate.api.nvidia.com/v1';
  const apiUrl = baseUrl + '/chat/completions';
  
  const optionsText = options
    .map((opt, idx) => (idx + 1) + '. ' + opt)
    .join('\n');
  
  const systemPrompt = `You are an intelligent quiz assistant taking a Coursera quiz. Your task is to answer the following question by selecting the most correct option.\n\nQuestion: ${question}\n\nOptions:\n${optionsText}\n\nIMPORTANT INSTRUCTIONS:\n1. Analyze the question carefully\n2. Evaluate each option thoroughly\n3. Select the SINGLE BEST answer\n4. Respond with EXACTLY the text of one option, word-for-word\n5. Do NOT paraphrase, explain, or add anything else\n6. Output ONLY the option text, nothing more\n\nYour answer:`;
  
  try {
    console.log('🔗 Calling NVIDIA NIM API at ' + apiUrl + '...');
    console.log('🤖 Using model: ' + selectedModel);
    console.log('🔑 Using API key: ' + nvidiaApiKey.substring(0, 14) + '...');
    console.log('📋 Payload:', {
      model: selectedModel,
      messageCount: 1,
      temperature: 0.1,
      maxTokens: 512,
      topP: 0.9
    });
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + nvidiaApiKey,
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: [
          {
            role: 'user',
            content: systemPrompt
          }
        ],
        temperature: 0.1,
        max_tokens: 512,
        top_p: 0.9
      })
    });
    
    console.log('📊 API Response Status: ' + response.status + ' ' + response.statusText);
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('❌ API returned error:', errorData);
      
      let errorMsg = 'NVIDIA NIM API error (' + response.status + ')';
      
      try {
        const parsed = JSON.parse(errorData);
        errorMsg = errorMsg + ': ' + (parsed.error?.message || parsed.message || errorData);
      } catch (e) {
        errorMsg = errorMsg + ': ' + errorData;
      }
      
      throw new Error(errorMsg);
    }
    
    const data = await response.json();
    console.log('✅ API Response received:', data);
    
    if (data.choices && data.choices[0] && data.choices[0].message) {
      const answer = data.choices[0].message.content.trim();
      console.log('✅ Got answer from NVIDIA NIM (' + selectedModel + '): ' + answer);
      return answer;
    } else {
      if (data.error) {
        const errorMsg = data.error.message || JSON.stringify(data.error);
        console.error('❌ API returned error:', errorMsg);
        throw new Error('❌ Unexpected response structure: ' + errorMsg);
      } else {
        console.error('❌ Unexpected response structure:', data);
        throw new Error('Unexpected response format from NVIDIA NIM API - missing choices/message');
      }
    }
  } catch (error) {
    console.error('❌ Error calling NVIDIA NIM API:', error);
    
    if (error.message === 'Failed to fetch') {
      console.error('💡 This is likely a network, CORS, or permission error.');
      console.error('💡 Make sure manifest.json has host permission for: *://integrate.api.nvidia.com/*');
      console.error('💡 Try reloading the extension after updating manifest.json');
    }
    
    throw error;
  }
}

console.log('✅ Background service worker loaded');