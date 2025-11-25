# Wisp Extended - Setup & Usage Guide

This is an extended version of Wisp that adds LLM-powered transcript cleanup using Gemini (Google) or Groq.

## What's New

**LLM Cleanup Feature:**
- Automatically cleans up raw speech-to-text transcripts before copying to clipboard
- Fixes punctuation and capitalization
- Removes filler words (um, uh, like, you know, etc.)
- Removes false starts and abandoned sentences
- Formats lists as Markdown bullets when appropriate
- Two modes: "General notes" and "Email-style prose"
- Shows clear error messages if cleanup fails (nothing copied - you can retry or fix configuration)

---

## Setup Instructions

### 1. Install Dependencies

```bash
pnpm install
```

This will install all dependencies including:
- `ai` - Vercel AI SDK core
- `@ai-sdk/google` - Google Gemini provider
- `@ai-sdk/groq` - Groq provider

### 2. Set Up API Keys

You need API keys for the LLM providers. Choose at least one:

#### Option A: Google Gemini (Recommended)

1. Get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Set the environment variable:

```bash
# macOS/Linux
export GOOGLE_GENERATIVE_AI_API_KEY=your-api-key-here

# Windows (PowerShell)
$env:GOOGLE_GENERATIVE_AI_API_KEY="your-api-key-here"

# Windows (Command Prompt)
set GOOGLE_GENERATIVE_AI_API_KEY=your-api-key-here
```

#### Option B: Groq

1. Get an API key from [Groq Console](https://console.groq.com/)
2. Set the environment variable:

```bash
# macOS/Linux
export GROQ_API_KEY=your-api-key-here

# Windows (PowerShell)
$env:GROQ_API_KEY="your-api-key-here"

# Windows (Command Prompt)
set GROQ_API_KEY=your-api-key-here
```

#### Making Environment Variables Persistent

**macOS/Linux:**
Add to your `~/.bashrc`, `~/.zshrc`, or `~/.profile`:

```bash
export GOOGLE_GENERATIVE_AI_API_KEY=your-api-key-here
export GROQ_API_KEY=your-api-key-here
```

**Windows:**
Use System Properties → Environment Variables to add them permanently.

### 3. Set Up Deepgram API Key

You still need a Deepgram API key for speech-to-text:

1. Get your API key from [deepgram.com](https://deepgram.com) (free $200 credit)
2. Run the app (see below)
3. Enter your Deepgram API key in the settings panel

---

## Running the App

### Development Mode

```bash
pnpm dev
```

This will:
1. Start the Vite dev server (renderer process)
2. Build and launch the Electron app (main process)
3. Open DevTools automatically

The app will hot-reload when you make changes to renderer code.

### Production Build

```bash
pnpm build
pnpm package
```

This creates a distributable package in the `release/` directory.

---

## Usage

### Basic Workflow

1. **Launch the app**
   - Global shortcut: `Ctrl+Shift+Space` (or `Cmd+Shift+Space` on macOS)

2. **Configure LLM settings** (first time)
   - Click "LLM Cleanup Settings" to expand
   - Choose provider: Gemini (Google) or Groq
   - Choose mode: "General notes" or "Email-style"
   - Verify that API key status shows "API Key Configured" (green)

3. **Record speech**
   - Press `Space` to start/stop recording
   - Or click the Record button
   - Speak naturally with filler words

4. **Copy cleaned text**
   - Press `Ctrl+C` (or `Cmd+C` on macOS)
   - Or click "Copy to Clipboard" button
   - Watch the status bar: "Cleaning transcript..." → "Cleaned & copied ✓"

5. **Paste anywhere**
   - The cleaned text is now in your clipboard
   - Paste into any app with `Ctrl+V`

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+Space` | Show/hide Wisp window |
| `Space` | Start/stop recording |
| `Ctrl+C` | Copy transcript (with cleanup) |
| `Delete` | Clear transcript |
| `Escape` | Stop recording |

### LLM Modes

**General Notes Mode:**
- Bullet-friendly formatting
- Converts lists to Markdown bullets (-)
- Neutral, clear tone
- Best for: Notes, to-do lists, brainstorming

**Email-Style Mode:**
- Full sentences and paragraphs
- Polite, professional tone
- Avoids bullet points unless you clearly enumerate items
- Best for: Emails, messages, formal communication

---

## Status Bar Indicators

The status bar at the bottom shows:

| Status | Meaning |
|--------|---------|
| "Cleaning transcript..." | LLM is processing your text |
| "Cleaned & copied ✓" | Successfully cleaned and copied |
| "Cleanup failed: [error]" | Cleanup failed - nothing copied, check error and retry |
| "Recording - speak now" | Actively recording audio |
| "{N} words transcribed" | Ready to copy |

---

## Troubleshooting

### "API Key Required" warning

**Problem:** Yellow warning showing "API Key Required"

**Solution:**
1. Make sure you set the environment variable for your chosen provider
2. Restart the app after setting env vars
3. Check the variable name matches exactly:
   - Google: `GOOGLE_GENERATIVE_AI_API_KEY`
   - Groq: `GROQ_API_KEY`

### Cleanup fails with error message

**Problem:** Status shows "Cleanup failed: [error message]"

**Possible causes:**
1. API key not set or incorrect
2. No internet connection
3. Rate limit exceeded (free tier)
4. API service down

**Debug steps:**
1. Read the error message in the status bar - it usually tells you what's wrong
2. Open DevTools (View → Toggle Developer Tools)
3. Check Console for detailed logs with context:
   - Look for `❌ cleanTranscript failed` messages
   - Check the logged context (provider, mode, inputLength)
   - Review the error and stack trace
4. Verify env var: In DevTools Console, run:
   ```javascript
   await window.electronAPI.hasLlmApiKey('google')
   // Should return true if key is set
   ```
5. Fix the issue and click Copy again to retry

### Build fails with TypeScript errors

**Problem:** TypeScript compilation errors when building

**Solution:**
```bash
# Clear build cache
rm -rf dist/
pnpm build
```

### App won't start in production

**Problem:** Packaged app crashes on launch

**Solution:**
- Environment variables don't carry over to packaged apps
- For production, consider using a `.env` file or system-level env vars
- Check logs in:
  - macOS: `~/Library/Logs/wisp/`
  - Windows: `%USERPROFILE%\AppData\Roaming\wisp\logs\`
  - Linux: `~/.config/wisp/logs/`

---

## Architecture Notes

### How It Works

1. **Speech-to-text:** Deepgram WebSocket API (in renderer)
2. **LLM cleanup:** Vercel AI SDK (in main process)
3. **API keys:** Environment variables (main process only)
4. **Clipboard:** Electron clipboard API (main process)

### Security

- API keys never exposed to renderer process
- All LLM calls happen in the sandboxed main process
- Keys read from environment variables, not stored in files
- IPC bridge provides controlled access

### File Structure

```
src/
├── main/
│   ├── main.ts          # Electron main process + IPC handlers
│   ├── llm.ts           # LLM cleanup logic (NEW)
│   ├── preload.ts       # IPC bridge (extended)
│   └── utils.ts
└── renderer/
    ├── components/
    │   ├── LlmSettings.tsx      # LLM config UI (NEW)
    │   ├── ActionButtons.tsx    # Copy button (modified)
    │   ├── StatusBar.tsx        # Status display (modified)
    │   └── ...
    ├── hooks/
    │   └── useKeyboardShortcuts.ts  # Keyboard handlers (modified)
    ├── store/
    │   └── useStore.ts          # Zustand state (extended)
    └── App.tsx                  # Main app (modified)
```

---

## Testing

### Running Automated Tests

The project includes automated tests for the LLM cleanup logic:

```bash
# Run tests once
pnpm test

# Run tests in watch mode (auto-rerun on changes)
pnpm test:watch

# Run tests with interactive UI
pnpm test:ui
```

**What's tested:**
- Error handling (missing API keys, empty responses, network failures)
- Success cases (cleaned text output, whitespace trimming)
- Mode-specific behavior (general vs email prompts)
- Logging with context

---

## Development Tips

### Adding a New LLM Provider

1. Install the provider SDK: `pnpm add @ai-sdk/provider-name`
2. Update `src/main/llm.ts`:
   - Add to `LlmProvider` type
   - Add to `ENV_VAR_MAP`
   - Add to `MODEL_MAP`
   - Add case in `cleanTranscript` function
3. Update `src/main/main.ts`:
   - Add to `has-llm-api-key` handler
4. Update `src/renderer/components/LlmSettings.tsx`:
   - Add option to dropdown

### Adjusting System Prompts

Edit the `SYSTEM_PROMPTS` object in `src/main/llm.ts` to change how the LLM cleans transcripts.

### Changing Models

Edit `MODEL_MAP` in `src/main/llm.ts`:
- Google: Try `gemini-2.0-flash`, `gemini-1.5-pro`
- Groq: Try `llama-3.1-70b-versatile`, `mixtral-8x7b-32768`

---

## Support

For issues with:
- **Wisp Extended features:** Create an issue in this repo
- **Original Wisp features:** See [Wisp repo](https://github.com/Isa1asN/wisp)
- **Deepgram API:** See [Deepgram docs](https://developers.deepgram.com/)
- **Vercel AI SDK:** See [SDK docs](https://sdk.vercel.ai/docs)

---

## License

MIT License (same as original Wisp)
