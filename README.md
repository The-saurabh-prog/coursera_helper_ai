# Coursera Quiz AI

🤖 An AI-powered Chrome extension that automatically completes Coursera quizzes using NVIDIA's free NIM API.

## Features

- ✅ Automatically detects quiz questions on Coursera
- ✅ Uses NVIDIA NIM with Llama 3.1 8B Instruct for intelligent answer generation
- ✅ Auto-fills and submits quiz answers
- ✅ Simple, clean interface
- ✅ Secure: Your API key is stored locally only
- ✅ Fast and efficient processing
- ✅ Free to use with NVIDIA's free API tier

## Prerequisites

- Google Chrome browser
- A free NVIDIA NIM API key (from NVIDIA Build)
- A Coursera account

## Setup Instructions

### Step 1: Get Your NVIDIA NIM API Key

1. Visit [NVIDIA Build](https://build.nvidia.com/explore/discover)
2. Search for **"llama-3.1-8b-instruct"** or any other available model
3. Click on the model to open its page
4. In the right pane, click **"Get API Key"**
5. Sign up with your email (or log in if you have an NVIDIA account)
6. Copy your API key and save it somewhere secure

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
2. Paste your NVIDIA NIM API key in the "API Key" field
3. Click **"Save API Key"**
4. You should see a success message

## How to Use

1. **Open a Coursera Quiz**: Navigate to any quiz on Coursera
2. **Click the Extension Icon**: Click the Coursera Quiz AI icon in your toolbar
3. **Click "Start Quiz Completion"**: The extension will:
   - Detect all questions on the page
   - Get AI-generated answers from NVIDIA NIM
   - Automatically fill in and submit answers
4. **Wait for Completion**: The extension will process all questions and show progress

## How It Works

```
User Click → Detect Quiz Questions → Extract Question Text & Options
                                           ↓
                                    Send to NVIDIA NIM API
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
- **`src/background.js`**: Service worker that calls NVIDIA NIM API, handles messaging
- **`src/popup.html`**: User interface for the popup
- **`src/popup.js`**: Popup functionality and state management
- **`src/popup.css`**: Styling for the popup

## NVIDIA NIM API Details

**Model Used**: `meta/llama-3.1-8b-instruct`

**API Endpoint**: `https://integrate.api.nvidia.com/v1/chat/completions`

**Authentication**: Bearer token (your NVIDIA NIM API key)

**Free Tier Benefits**:
- Free serverless API access
- No credit card required
- Rate limiting available
- Production-ready infrastructure

**API Features**:
- OpenAI-compatible API format
- Temperature control for consistency
- Token limit management
- Fast inference times

## Important Notes

⚠️ **Disclaimer**: 
- This extension is for educational purposes only
- Using automation tools may violate Coursera's Terms of Service
- AI-generated answers may not always be accurate
- Use at your own risk

### NVIDIA NIM Free Tier

- **Availability**: Completely free serverless API access
- **Models**: Access to multiple free models (Llama, Nemotron, etc.)
- **Rate Limits**: Standard rate limiting applied
- **Performance**: Optimized inference on NVIDIA infrastructure
- **Data Privacy**: Your queries go to NVIDIA's API (read their privacy policy)

For more details, visit: https://docs.api.nvidia.com/nim/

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
- Make sure you copied the complete API key from NVIDIA Build
- Try generating a new API key

### Questions not being answered correctly?
- NVIDIA NIM may be experiencing high load - try again later
- Some questions may require domain-specific knowledge
- Try the refresh button or manually answer difficult questions

### Rate limit errors?
- NVIDIA NIM has rate limiting on the free tier
- Wait a few minutes before trying again
- Consider upgrading to a paid plan for higher limits

## Privacy & Security

- Your API key is stored **locally only** in Chrome's secure storage
- Questions are sent to NVIDIA's NIM API for processing
- The extension doesn't track or store your quiz answers
- No data is shared with third parties beyond NVIDIA
- Review NVIDIA's privacy policy at: https://www.nvidia.com/en-us/about-nvidia/privacy-policy/

## API Usage Monitoring

To monitor your NVIDIA API usage:
1. Visit [NVIDIA Build Dashboard](https://build.nvidia.com)
2. Check your account usage and current quota

## License

MIT License - Feel free to modify and use for personal purposes

## Contributing

Found a bug or want to improve the extension? Feel free to:
- Report issues
- Submit pull requests
- Suggest features

## Disclaimer

This project is not affiliated with Coursera or NVIDIA. Use responsibly and in accordance with Coursera's Terms of Service.

---

**Made with ❤️ for Coursera learners**
