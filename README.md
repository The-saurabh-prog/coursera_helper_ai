# Coursera Quiz AI

🤖 An AI-powered Chrome extension that automatically completes Coursera quizzes using Google's Gemini API.

## Features

- ✅ Automatically detects quiz questions on Coursera
- ✅ Uses Google Gemini 2.5 Flash for intelligent answer generation
- ✅ Auto-fills and submits quiz answers
- ✅ Simple, clean interface
- ✅ Secure: Your API key is stored locally only
- ✅ Fast and efficient processing

## Prerequisites

- Google Chrome browser
- A free Google Gemini API key
- A Coursera account

## Setup Instructions

### Step 1: Get Your Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click **"Create API Key"**
3. Select **"Create API key in new project"**
4. Copy your API key (keep it private!)

### Step 2: Install the Extension

#### Option A: Install from source (Recommended for development)

1. Clone or download this repository:
   ```bash
   git clone <repository-url>
   cd coursera-quiz-ai
   ```

2. Open Chrome and go to `chrome://extensions/`

3. Enable **"Developer mode"** (toggle in top right)

4. Click **"Load unpacked"**

5. Select the `coursera-quiz-ai` folder

6. The extension should now appear in your extensions list

#### Option B: Manual installation

1. Download all files and folders
2. Follow steps 2-5 above

### Step 3: Configure Your API Key

1. Click the extension icon in Chrome toolbar
2. Paste your Gemini API key in the "API Key" field
3. Click **"Save API Key"**
4. You should see a success message

## How to Use

1. **Open a Coursera Quiz**: Navigate to any quiz on Coursera
2. **Click the Extension Icon**: Click the Coursera Quiz AI icon in your toolbar
3. **Click "Start Quiz Completion"**: The extension will:
   - Detect all questions on the page
   - Get AI-generated answers from Gemini
   - Automatically fill in and submit answers
4. **Wait for Completion**: The extension will process all questions and show progress

## How It Works

```
User Click → Detect Quiz Questions → Extract Question Text & Options
                                          ↓
                                   Send to Gemini API
                                          ↓
                                   Get AI Answer Back
                                          ↓
                                   Match Answer to Option
                                          ↓
                                   Click Answer Option
                                          ↓
                                   Move to Next Question
                                          ↓
                                   Repeat until Done
```

## Architecture

- **`manifest.json`**: Extension configuration and permissions
- **`src/content.js`**: Runs on Coursera pages, detects questions, handles DOM interaction
- **`src/background.js`**: Service worker that calls Gemini API, handles messaging
- **`src/popup.html`**: User interface for the popup
- **`src/popup.js`**: Popup functionality and state management
- **`src/popup.css`**: Styling for the popup

## Important Notes

⚠️ **Disclaimer**: 
- This extension is for educational purposes only
- Using automation tools may violate Coursera's Terms of Service
- AI-generated answers may not always be accurate
- Use at your own risk

### Gemini API Costs
- **Free Tier**: 60 requests per minute (usually sufficient for quizzes)
- **Paid Tier**: Additional requests available, see [Google's pricing](https://ai.google.dev/pricing)

## Troubleshooting

### Extension not working?
1. Make sure you're on a Coursera quiz page
2. Check that your API key is properly saved
3. Open DevTools (F12) and check Console for errors

### No questions detected?
- Some Coursera quizzes have different structures
- Try refreshing the page and opening the quiz again
- The extension may need updates for new Coursera layouts

### "API key not configured" error?
- Go back to the popup and save your API key again
- Make sure you copied the complete API key from Google AI Studio

### Questions not being answered correctly?
- Gemini may need better context - ensure questions are clearly visible
- Some questions may require domain-specific knowledge
- Try the refresh button or manually answer difficult questions

## Privacy & Security

- Your API key is stored **locally only** in Chrome's secure storage
- Questions are sent to Google's Gemini API for processing
- The extension doesn't track or store your quiz answers
- No data is shared with third parties

## API Usage Monitoring

To monitor your API usage:
1. Visit [Google AI Studio](https://makersuite.google.com/app/usage)
2. See your API calls and current quota

## License

MIT License - Feel free to modify and use for personal purposes

## Contributing

Found a bug or want to improve the extension? Feel free to:
- Report issues
- Submit pull requests
- Suggest features

## Disclaimer

This project is not affiliated with Coursera. Use responsibly and in accordance with Coursera's Terms of Service.

---

**Made with ❤️ for Coursera learners**
