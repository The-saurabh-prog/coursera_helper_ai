/**
 * Content Script - Runs on Coursera pages
 * Detects quiz elements and handles answer submission
 */

// Quiz state
let quizState = {
  isActive: false,
  questions: [],
  currentQuestion: 0,
  answers: {}
};

// Listen for messages from popup and background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startQuiz') {
    startQuizCompletion();
    sendResponse({ status: 'started' });
  } else if (request.action === 'nextQuestion') {
    submitCurrentAnswer();
    sendResponse({ status: 'submitted' });
  }
});

/**
 * Extract quiz questions from the current page
 */
function extractQuizQuestions() {
  const questions = [];
  
  // Coursera quiz questions are in div.css-ybrhvy or similar containers
  // Look for divs that contain question text
  const questionContainers = document.querySelectorAll('div[class*="css-"]');
  
  const processedRadioNames = new Set();
  
  questionContainers.forEach((container) => {
    const questionText = container.textContent?.trim();
    
    // Filter for actual question text
    if (questionText && questionText.length > 10 && questionText.length < 500) {
      // Check if this container or a nearby one has radio inputs
      let radioOptions = container.querySelectorAll('input[type="radio"]');
      
      // If no radios in this container, check parent
      if (radioOptions.length === 0) {
        radioOptions = container.parentElement?.querySelectorAll('input[type="radio"]');
      }
      
      // If we found radios, extract the unique question
      if (radioOptions && radioOptions.length > 0) {
        // Use the radio name as a unique identifier to avoid duplicates
        const radioName = radioOptions[0].name;
        
        if (!processedRadioNames.has(radioName)) {
          processedRadioNames.add(radioName);
          
          const options = [];
          
          radioOptions.forEach((radio) => {
            const label = radio.closest('label')?.textContent?.trim();
            
            if (label && label.length > 0) {
              options.push({
                text: label,
                element: radio.closest('label') || radio.parentElement,
                inputElement: radio,
                type: 'radio'
              });
            }
          });
          
          if (options.length > 0) {
            questions.push({
              id: `question-${radioName}`,
              index: questions.length,
              text: questionText,
              options: options,
              element: container,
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



/**
 * Start the quiz completion process
 */
async function startQuizCompletion() {
  console.log('🚀 Starting quiz completion...');
  
  quizState.questions = extractQuizQuestions();
  quizState.isActive = true;
  quizState.currentQuestion = 0;

  console.log(`📋 Found ${quizState.questions.length} questions`);
  
  if (quizState.questions.length === 0) {
    const msg = 'No quiz questions found on this page. Make sure you are on a quiz page.';
    console.error(msg);
    alert(msg);
    return;
  }

  console.log(`Starting to process ${quizState.questions.length} questions...`);
  
  // Process each question
  for (let i = 0; i < quizState.questions.length; i++) {
    quizState.currentQuestion = i;
    const question = quizState.questions[i];
    
    console.log(`\n📝 Processing question ${i + 1}/${quizState.questions.length}`);
    console.log(`Question text: ${question.text}`);
    console.log(`Available options:`, question.options.map(o => o.text));
    
    // Get answer from Gemini
    try {
      const response = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({
          action: 'getAnswer',
          question: question.text,
          options: question.options.map(o => o.text)
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.error(`❌ Message passing error:`, chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
          } else if (!response) {
            console.error(`❌ No response received from background script`);
            reject(new Error('No response from background script'));
          } else {
            console.log(`✅ Response received:`, response);
            resolve(response);
          }
        });
      });

      const answer = response?.answer;
      
      if (!answer) {
        console.error(`❌ No answer in response:`, response);
        continue;
      }
      
      console.log(`✅ Gemini answer: ${answer}`);
      
      // Store the answer
      quizState.answers[question.id] = answer;
      
      // Submit the answer
      await submitAnswer(question, answer);
      
      // Small delay between questions
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`❌ Error processing question ${i + 1}:`, error);
    }
  }

  console.log('\n✅ Quiz completion finished!');
  quizState.isActive = false;
}

/**
 * Submit answer for a specific question
 */
async function submitAnswer(question, answer) {
  try {
    console.log(`Searching for answer: "${answer.substring(0, 50)}..."`);
    
    // Find the correct option - try exact match first, then partial
    let correctOption = question.options.find(opt => 
      opt.text.toLowerCase().trim() === answer.toLowerCase().trim()
    );

    // If no exact match, try partial match
    if (!correctOption) {
      correctOption = question.options.find(opt => {
        const optText = opt.text.toLowerCase().trim();
        const ansText = answer.toLowerCase().trim();
        return optText.includes(ansText) || ansText.includes(optText);
      });
    }

    if (!correctOption) {
      console.warn(`Could not find option matching: ${answer}`);
      console.log('Available options:', question.options.map(o => o.text));
      return false;
    }

    console.log(`Found matching option: ${correctOption.text}`);
    
    // Click the radio input directly
    const radioInput = correctOption.inputElement;
    if (radioInput) {
      radioInput.click();
      
      // Trigger change event in case Coursera listens for it
      radioInput.dispatchEvent(new Event('change', { bubbles: true }));
      radioInput.dispatchEvent(new Event('input', { bubbles: true }));
      
      console.log(`Selected: ${correctOption.text}`);
      return true;
    } else {
      console.warn('Could not find radio input element');
      return false;
    }
  } catch (error) {
    console.error('Error submitting answer:', error);
    return false;
  }
}

/**
 * Submit the current question's answer
 */
function submitCurrentAnswer() {
  const question = quizState.questions[quizState.currentQuestion];
  const answer = quizState.answers[question.id];

  if (answer) {
    submitAnswer(question, answer);
  }
}

// Inject a button into the page for easy access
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

// Inject button when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectQuizButton);
} else {
  injectQuizButton();
}

console.log('Coursera Quiz AI content script loaded');
