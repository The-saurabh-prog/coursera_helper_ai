/**
 * Background Service Worker
 * Handles Gemini API calls and message routing
 */

const GEMINI_API_KEY = ''; // User will set this in settings

// Store API key globally
let geminiApiKey = '';

// Load API key from storage on startup
chrome.storage.sync.get('geminiApiKey', (result) => {
  if (result.geminiApiKey) {
    geminiApiKey = result.geminiApiKey;
    console.log('✅ Gemini API key loaded from storage');
  } else {
    console.warn('⚠️ No Gemini API key found in storage. Please configure it in the extension settings.');
  }
});

// Listen for storage changes to update API key
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes.geminiApiKey) {
    geminiApiKey = changes.geminiApiKey.newValue;
    console.log('✅ Gemini API key updated from storage');
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log(`📨 Received message from content script: ${request.action}`);
  
  // Handle async operations
  if (request.action === 'getAnswer') {
    console.log(`📝 Processing question: ${request.question.substring(0, 50)}...`);
    console.log(`📋 Options: ${request.options.join(', ')}`);
    
    getAnswerFromGemini(request.question, request.options)
      .then(answer => {
        console.log(`✅ Sending answer back to content script: ${answer.substring(0, 50)}...`);
        sendResponse({ answer });
      })
      .catch(error => {
        console.error('❌ Gemini API error:', error);
        sendResponse({ error: error.message });
      });
    
    // Return true to indicate we'll send response asynchronously
    return true;
  } else if (request.action === 'setApiKey') {
    chrome.storage.sync.set({ geminiApiKey: request.apiKey });
    sendResponse({ status: 'saved' });
  } else if (request.action === 'getApiKey') {
    chrome.storage.sync.get('geminiApiKey', (result) => {
      sendResponse({ apiKey: result.geminiApiKey || '' });
    });
    return true;
  }
});

/**
 * Call Google Gemini API to get answer for a question
 */
async function getAnswerFromGemini(questionText, options) {
  if (!geminiApiKey) {
    throw new Error('Gemini API key not configured. Please set it in the extension settings.');
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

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
    console.log(`🔗 Calling Gemini API: ${apiUrl.substring(0, 50)}...`);
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 256
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    
    // Extract the answer from the response
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      const answer = data.candidates[0].content.parts[0].text.trim();
      console.log(`✅ Got answer from Gemini: ${answer}`);
      return answer;
    } else {
      throw new Error('Unexpected response format from Gemini API');
    }
  } catch (error) {
    console.error('❌ Error calling Gemini API:', error);
    throw error;
  }
}

console.log('Coursera Quiz AI background script loaded');
