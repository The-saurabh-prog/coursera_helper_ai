/**
 * Background Service Worker
 * Handles NVIDIA NIM API calls and message routing
 * 
 * Uses NVIDIA NIM with OpenAI SDK-compatible endpoint:
 * - Base URL: https://integrate.api.nvidia.com/v1
 * - Model: meta/llama-3.1-8b-instruct
 */

// Store API key globally
let nvidiaApiKey = '';

// Load API key from storage on startup
chrome.storage.sync.get('nvidiaApiKey', (result) => {
  if (result.nvidiaApiKey) {
    nvidiaApiKey = result.nvidiaApiKey;
    console.log('✅ NVIDIA NIM API key loaded from storage');
  } else {
    console.warn('⚠️ No NVIDIA NIM API key found in storage. Please configure it in the extension settings.');
  }
});

// Listen for storage changes to update API key
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes.nvidiaApiKey) {
    nvidiaApiKey = changes.nvidiaApiKey.newValue;
    console.log('✅ NVIDIA NIM API key updated from storage');
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log(`📨 Received message from content script: ${request.action}`);
  
  // Handle async operations
  if (request.action === 'getAnswer') {
    console.log(`📝 Processing question: ${request.question.substring(0, 50)}...`);
    console.log(`📋 Options: ${request.options.join(', ')}`);
    
    getAnswerFromNVIDIA(request.question, request.options)
      .then(answer => {
        console.log(`✅ Sending answer back to content script: ${answer.substring(0, 50)}...`);
        sendResponse({ answer });
      })
      .catch(error => {
        console.error('❌ NVIDIA NIM API error:', error);
        sendResponse({ error: error.message });
      });
    
    // Return true to indicate we'll send response asynchronously
    return true;
  } else if (request.action === 'setApiKey') {
    chrome.storage.sync.set({ nvidiaApiKey: request.apiKey });
    sendResponse({ status: 'saved' });
  } else if (request.action === 'getApiKey') {
    chrome.storage.sync.get('nvidiaApiKey', (result) => {
      sendResponse({ apiKey: result.nvidiaApiKey || '' });
    });
    return true;
  }
});

/**
 * Call NVIDIA NIM API to get answer for a question
 * Uses OpenAI SDK-compatible endpoint with Llama 3.1 8B Instruct model
 * 
 * This mimics the pattern:
 * const openai = new OpenAI({
 *   apiKey: 'your-nvidia-key',
 *   baseURL: 'https://integrate.api.nvidia.com/v1',
 * })
 */
async function getAnswerFromNVIDIA(questionText, options) {
  if (!nvidiaApiKey) {
    throw new Error('NVIDIA NIM API key not configured. Please set it in the extension settings.');
  }

  // NVIDIA NIM API uses OpenAI SDK-compatible endpoint
  const baseURL = 'https://integrate.api.nvidia.com/v1';
  const apiUrl = `${baseURL}/chat/completions`;

  // Format the prompt
  const optionsText = options
    .map((opt, i) => `${i + 1}. ${opt}`)
    .join('\n');

  const prompt = `You are taking a Coursera quiz. Answer the following question by selecting the most correct option.

Question: ${questionText}

Options:
${optionsText}

IMPORTANT: You MUST respond with EXACTLY the text of one of the options above, word-for-word. Do not paraphrase or add anything else. Just the option text exactly as written.`;

  try {
    console.log(`🔗 Calling NVIDIA NIM API at ${apiUrl}...`);
    console.log(`🔑 Using API key: ${nvidiaApiKey.substring(0, 20)}...`);
    console.log(`📋 Payload:`, {
      model: 'meta/llama-3.1-8b-instruct',
      messageCount: 1,
      temperature: 0.2,
      maxTokens: 256,
      topP: 0.7
    });
    
    // Send request to NVIDIA NIM (OpenAI SDK-compatible)
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${nvidiaApiKey}`,
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        model: 'meta/llama-3.1-8b-instruct',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.2,
        max_tokens: 256,
        top_p: 0.7
      })
    });

    console.log(`📊 API Response Status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Error response:`, errorText);
      let errorMsg = `NVIDIA NIM API error (${response.status})`;
      try {
        const errorData = JSON.parse(errorText);
        errorMsg = `${errorMsg}: ${errorData.error?.message || errorData.message || errorText}`;
      } catch (e) {
        errorMsg = `${errorMsg}: ${errorText}`;
      }
      throw new Error(errorMsg);
    }

    const data = await response.json();
    console.log(`✅ API Response received:`, data);
    
    // Extract the answer from the response (OpenAI SDK-compatible format)
    if (data.choices && data.choices[0] && data.choices[0].message) {
      const answer = data.choices[0].message.content.trim();
      console.log(`✅ Got answer from NVIDIA NIM: ${answer}`);
      return answer;
    } else if (data.error) {
      // Handle API error response
      const errorMsg = data.error.message || JSON.stringify(data.error);
      console.error(`❌ API returned error:`, errorMsg);
      throw new Error(`NVIDIA NIM API error: ${errorMsg}`);
    } else {
      console.error(`❌ Unexpected response structure:`, data);
      throw new Error('Unexpected response format from NVIDIA NIM API - missing choices/message');
    }
  } catch (error) {
    console.error('❌ Error calling NVIDIA NIM API:', error);
    
    // Check if it's a network/CORS error
    if (error.message === 'Failed to fetch') {
      console.error('💡 This is likely a network, CORS, or permission error.');
      console.error('💡 Make sure manifest.json has host permission for: *://integrate.api.nvidia.com/*');
      console.error('💡 Try reloading the extension after updating manifest.json');
    }
    
    throw error;
  }
}

console.log('Coursera Quiz AI background script loaded - Using NVIDIA NIM API (OpenAI-compatible)');
