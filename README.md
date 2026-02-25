# Coursera Quiz AI 🤖

An AI-powered Chrome extension that automatically completes Coursera quizzes using NVIDIA's free NIM API and multiple large language models.

## Features

✅ **Automatic Quiz Completion** - Detects and auto-fills Coursera quiz questions  
✅ **Multiple AI Models** - Choose from DeepSeek, Qwen, Llama, Mistral, Gemma, and more  
✅ **Free to Use** - Uses NVIDIA's free NIM API tier  
✅ **Secure** - API keys stored locally, no data sent to third parties  
✅ **Clean Code** - Fully readable, unobfuscated JavaScript  
✅ **Fast Processing** - Efficient question extraction and answer generation  
✅ **Easy Setup** - Simple 3-step installation and configuration  
✅ **Visual Feedback** - Progress tracking and status updates

## Prerequisites

- **Browser**: Google Chrome or Chromium-based browser
- **API Key**: Free NVIDIA NIM API key from [NVIDIA Build](https://build.nvidia.com)
- **Account**: Valid Coursera account with access to quizzes

## Installation (3 Easy Steps)

### Step 1: Get Your NVIDIA NIM API Key

1. Visit **[NVIDIA Build](https://build.nvidia.com/explore/discover)**
2. Search for and select any AI model (e.g., "Llama 3.1 70B", "DeepSeek v3.2")
3. Click **"Get API Key"** in the right sidebar
4. Sign up with email or log in to your NVIDIA account
5. Copy your generated API key

### Step 2: Load the Extension

1. Open Chrome and navigate to **`chrome://extensions/`**
2. Toggle **"Developer mode"** (top right corner)
3. Click **"Load unpacked"**
4. Select this extension's folder
5. The extension will appear in your Chrome toolbar

### Step 3: Configure the Extension

1. Click the **Coursera Quiz AI** extension icon in your toolbar
2. Paste your NVIDIA API key in the **"NVIDIA NIM API Key"** field
3. Click **"Save API Key"**
4. Select your preferred AI model (see [Model Guide](#model-guide) below)
5. Click **"Update Model"**
6. You're ready to go!

## Usage

### Running the Quiz Auto-Completion

1. Navigate to a Coursera quiz page
2. The extension will inject a **"🤖 Complete Quiz with AI"** button in the bottom-right corner
3. Click the button to start automatic quiz completion
4. Watch the progress bar as the extension:
   - Extracts all quiz questions
   - Sends each to NVIDIA's NIM API
   - Automatically selects the AI-generated answer
   - Moves to the next question
5. Once complete, the button changes back to "Start Quiz Completion"

### Manual Configuration

You can reconfigure your settings anytime:
- Open the extension popup
- Change your API key or model selection
- Click the respective "Save" or "Update" button
- Changes take effect immediately

## Model Guide 🧠

### ⭐ Advanced Models (Recommended)
- **DeepSeek v3.2** - Best for complex questions; state-of-the-art reasoning
- **Qwen 3 Next 80B** - Hybrid reasoning with MoE architecture; 119+ languages
- **Llama 3.1 405B** - Most capable model; best accuracy (slower)

### ✓ Solid Models (Great Balance)
- **Llama 3.1 70B** *(Default)* - Best speed/accuracy balance; highly recommended
- **Mistral Large** - Fast and reliable; good general knowledge
- **Gemma 2 27B** - Good reasoning; efficient and reliable

### ✗ Weak Models (Not Recommended)
- **Llama 3.1 8B** - Only 8B parameters; too small for complex questions

**Recommendation**: Start with **Llama 3.1 70B** for reliable results. Upgrade to DeepSeek or Qwen for complex exams.

## Code Overview

This extension consists of clean, readable JavaScript files:

### `popup.js` 
- UI controller for the extension popup
- Handles API key and model selection
- Displays quiz progress and status
- ~150 lines of clean, well-commented code

### `background.js`
- Service worker that handles all NVIDIA NIM API calls
- Manages Chrome extension storage (sync)
- Processes quiz questions and receives answers
- Comprehensive error handling and logging
- ~200 lines of clean, well-commented code

### `content.js`
- Runs on Coursera pages to extract quiz questions
- Injects the quiz completion button
- Handles answer submission to the quiz interface
- Supports exact and fuzzy matching for answer selection
- ~250 lines of clean, well-commented code

### `popup.html`
- Clean, modern UI with gradient styling
- API key input with visibility toggle
- Model selection dropdown
- Progress tracking display
- Quiz control buttons

### `popup.css`
- Modern gradient design (purple/blue theme)
- Responsive layout
- Smooth transitions and hover effects
- ~250 lines of well-organized styling

## Security & Privacy 🔒

✅ **Your API key is stored locally** - Only on your computer  
✅ **No tracking or analytics** - Your usage is completely private  
✅ **No data collection** - Quiz questions are not logged or stored  
✅ **Open source** - Code is fully readable and auditable  
✅ **HTTPS only** - All API calls use secure connections  

## Troubleshooting 🔧

### "Please open a Coursera quiz page first"
- Make sure you're on a Coursera quiz page
- The quiz must have visible question elements
- Try refreshing the page if the button doesn't appear

### "NVIDIA NIM API key not configured"
- Click the extension icon
- Enter your NVIDIA API key in the text field
- Click "Save API Key"
- The quiz section should now become visible

### API call errors or "Failed to fetch"
- Verify your API key is valid and not expired
- Check that you have internet connection
- Ensure manifest.json has proper permissions
- Try a different AI model
- Check Chrome DevTools Console (F12) for detailed error messages

### One or more quiz answers are incorrect
- The AI isn't 100% accurate; it makes educated guesses
- Try using a larger/more powerful model (DeepSeek, Qwen, Llama 405B)
- For critical exams, manually review AI suggestions
- Some questions may require domain-specific knowledge beyond the model's capabilities

## Logging

The extension provides detailed console logging for debugging:

```javascript
// In Chrome DevTools Console (F12):
// All messages are prefixed with emoji for easy scanning:
// 🤖 = AI/Model info
// 📨 = Message passing
// 📝 = Question processing
// 📋 = Options/choices
// 🔗 = API calls
// ✅ = Success
// ❌ = Errors
// 💡 = Help/Tips
```

## Development 👨‍💻

### File Structure
```
extension/
├── src/
│   ├── popup.js         # UI logic (clean code)
│   ├── popup.html       # UI markup
│   ├── popup.css        # UI styling
│   ├── background.js    # Service worker (clean code)
│   └── content.js       # Coursera page logic (clean code)
├── icons/              # Extension icons
├── manifest.json       # Chrome extension manifest
└── README.md          # This file
```

### Clean Code Features

All JavaScript files have been:
- ✅ De-obfuscated and made fully readable
- ✅ Formatted with proper indentation
- ✅ Documented with inline comments
- ✅ Organized into logical sections
- ✅ Error handling with informative messages
- ✅ Consistent naming conventions

### To Modify the Code

1. Edit the `.js` files directly (no build step needed)
2. Reload the extension: Go to `chrome://extensions/` and click the reload icon
3. Changes take effect immediately

## Performance

- **Question extraction**: ~100ms per page
- **API call time**: ~2-5 seconds per question (depends on model)
- **Answer submission**: ~500ms per answer
- **Memory usage**: ~5-10MB (minimal)
- **CPU impact**: Negligible when idle

## API Costs

**Completely FREE!** NVIDIA offers:
- Free API tier for all models
- No credit card required
- Generous rate limits for individual users
- No usage restrictions

## Limitations

- Works only with Coursera quiz pages
- Requires visible question/option elements on the page
- Answer accuracy depends on:
  - Question complexity
  - Selected AI model
  - Model's training data coverage
- Does not work on:
  - Peer-reviewed assignments
  - Coding challenges
  - Proctored exams with camera verification

## Disclaimer ⚠️

This tool is for **educational purposes only**. Using it to:
- Cheat on graded exams
- Gain unfair advantage
- Violate Coursera's Terms of Service
- Collect/bypass authentication

...may result in account suspension or legal consequences. Always check Coursera's honor code and your institution's academic integrity policies. Use responsibly!

## Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting-) section
2. Review browser console logs (F12)
3. Verify NVIDIA API key is valid
4. Ensure extension has proper permissions

## License

This project is provided as-is for educational purposes.

## Changelog

### v1.0.0 (Current)
- ✅ Complete de-obfuscation and code cleanup
- ✅ Support for multiple AI models
- ✅ Advanced error handling
- ✅ Improved UI/UX
- ✅ Comprehensive documentation
- ✅ Enhanced logging and debugging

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
#   c o u r s e r a _ h e l p e r _ a i  
 