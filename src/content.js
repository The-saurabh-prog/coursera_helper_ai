// Content Script - Runs on Coursera pages to find and auto-fill quiz answers

let quizState = {
  isActive: false,
  questions: [],
  currentQuestion: 0,
  answers: {}
};

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startQuiz') {
    startQuizCompletion();
    sendResponse({ status: 'started' });
  } else if (request.action === 'nextQuestion') {
    submitCurrentAnswer();
    sendResponse({ status: 'submitted' });
  }
});

// Extract quiz questions from the page
function extractQuizQuestions() {
  const questions = [];
  const questionElements = document.querySelectorAll('div[class*="css-"]');
  const seenRadioNames = new Set();
  
  questionElements.forEach(questionElement => {
    const questionText = questionElement.textContent?.trim();
    
    // Filter for valid questions (10-500 chars)
    if (questionText && questionText.length > 10 && questionText.length < 500) {
      let radioInputs = questionElement.querySelectorAll('input[type="radio"]');
      
      // Try alternate selector if no radios found
      if (radioInputs.length === 0) {
        radioInputs = questionElement.parentElement?.querySelectorAll('input[type="radio"]');
      }
      
      if (radioInputs && radioInputs.length > 0) {
        const radioName = radioInputs[0].name;
        
        // Skip if we've already processed this question
        if (!seenRadioNames.has(radioName)) {
          seenRadioNames.add(radioName);
          
          const options = [];
          radioInputs.forEach(radioInput => {
            const optionText = radioInput.closest('label')?.textContent?.trim();
            
            if (optionText && optionText.length > 0) {
              options.push({
                text: optionText,
                element: radioInput.closest('label') || radioInput.parentElement,
                inputElement: radioInput,
                type: 'radio'
              });
            }
          });
          
          if (options.length > 0) {
            questions.push({
              id: 'question-' + radioName,
              index: questions.length,
              text: questionText,
              options: options,
              element: questionElement,
              radioName: radioName,
              answered: false
            });
          }
        }
      }
    }
  });
  
  return questions;
}

// Main quiz completion function
async function startQuizCompletion() {
  console.log('🚀 Starting quiz completion...');
  
  quizState.questions = extractQuizQuestions();
  quizState.isActive = true;
  quizState.currentQuestion = 0;
  
  console.log('📋 Found ' + quizState.questions.length + ' questions...');
  
  if (quizState.questions.length === 0) {
    const message = 'No quiz questions found on this page. Make sure you are on a quiz page.';
    console.warn(message);
    alert(message);
    return;
  }
  
  console.log('Starting to process ' + quizState.questions.length + ' questions');
  
  for (let i = 0; i < quizState.questions.length; i++) {
    quizState.currentQuestion = i;
    const question = quizState.questions[i];
    
    console.log('\n📝 Processing question ' + (i + 1) + '/' + quizState.questions.length);
    console.log('Question text: ' + question.text);
    console.log('Available options:', question.options.map(opt => opt.text));
    
    try {
      const response = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({
          action: 'getAnswer',
          question: question.text,
          options: question.options.map(opt => opt.text)
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.error('❌ Message passing error:', chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
          } else if (!response) {
            console.error('❌ No response received from background script');
            reject(new Error('No response from background script'));
          } else {
            console.log('✅ Response received:', response);
            resolve(response);
          }
        });
      });
      
      const answer = response?.answer;
      
      if (!answer) {
        console.error('❌ No answer in response:', response);
        continue;
      }
      
      console.log('✅ Gemini answer: ' + answer);
      quizState.answers[question.id] = answer;
      
      await submitAnswer(question, answer);
      
      // Wait 1 second between questions
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('❌ Error processing question ' + (i + 1) + ':', error);
    }
  }
  
  console.log('\n✅ Quiz completion finished!');
  quizState.isActive = false;
}

// Submit an answer to a specific question
async function submitAnswer(question, answerText) {
  try {
    console.log('Searching for answer: "' + answerText.substring(0, 50) + '..."');
    
    // Find the option that matches the answer (exact match)
    let matchedOption = question.options.find(opt => 
      opt.text.toLowerCase().trim() === answerText.toLowerCase().trim()
    );
    
    // Try fuzzy matching if exact match fails
    if (!matchedOption) {
      matchedOption = question.options.find(opt => {
        const optLower = opt.text.toLowerCase().trim();
        const answerLower = answerText.toLowerCase().trim();
        return optLower.includes(answerLower) || answerLower.includes(optLower);
      });
    }
    
    if (!matchedOption) {
      console.warn('Could not find option matching: ' + answerText);
      console.log('Available options:', question.options.map(opt => opt.text));
      return false;
    }
    
    console.log('Found matching option: ' + matchedOption.text);
    
    const inputElement = matchedOption.inputElement;
    
    if (inputElement) {
      inputElement.click();
      inputElement.dispatchEvent(new Event('change', { bubbles: true }));
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      console.log('Selected: ' + matchedOption.text);
      return true;
    } else {
      console.error('Could not find radio input element');
      return false;
    }
  } catch (error) {
    console.error('Error submitting answer:', error);
    return false;
  }
}

function submitCurrentAnswer() {
  const question = quizState.questions[quizState.currentQuestion];
  const answer = quizState.answers[question.id];
  if (answer) {
    submitAnswer(question, answer);
  }
}

// Inject a button to start quiz completion
function injectQuizButton() {
  if (document.querySelector('#coursera-quiz-ai-button')) return;
  
  const button = document.createElement('button');
  button.id = 'coursera-quiz-ai-button';
  button.textContent = '🤖 Complete Quiz with AI';
  button.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 12px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
    z-index: 10000;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s;
  `;
  
  button.addEventListener('mouseover', () => {
    button.style.transform = 'scale(1.05)';
  });
  
  button.addEventListener('mouseout', () => {
    button.style.transform = 'scale(1)';
  });
  
  button.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'startQuiz' });
  });
  
  document.body.appendChild(button);
}

// Inject button when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectQuizButton);
} else {
  injectQuizButton();
}

console.log('✅ Coursera Quiz AI content script loaded');