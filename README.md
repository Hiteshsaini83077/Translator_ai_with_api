# Bhasha - Multilingual Translator

Bhasha is a full-stack AI translation application that translates text across 180+ languages and supports browser-based voice input.

The main application is in the [`hindi-english-translator/`](./hindi-english-translator) directory. It uses React and Vite for the frontend and Express with the OpenAI Responses API for translation.

## Features

- Text translation between 180+ languages
- Automatic source-language detection
- Custom source and target language names
- Browser speech recognition with automatic translation
- Copy translated text to the clipboard
- Responsive React interface
- Express API with input limits and validation
- Combined frontend and API production build

## Tech Stack

- React 19
- TypeScript
- Vite
- Express 5
- OpenAI Responses API
- Web Speech API
- Concurrently and TSX

## Prerequisites

- Node.js 20 or newer
- npm
- An OpenAI API key

## Project Structure

```text
openai/
|-- README.md
|-- .env.example
|-- src/                     # Minimal standalone Express/OpenAI example
|-- package.json
`-- hindi-english-translator/
    |-- src/                 # React frontend
    |-- server/              # Express translation API
    |-- public/
    |-- dist/                # Generated frontend build
    |-- dist-server/         # Generated server build
    `-- package.json
```

## Setup

1. Clone the repository and open the application directory:

   ```powershell
   git clone https://github.com/Hiteshsaini83077/Translator_ai_with_api.git
   cd Translator_ai_with_api/hindi-english-translator
   ```

2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create the environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Add your OpenAI API key to `.env`:

   ```dotenv
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3001
   ```

The API server may also read `OPENAI_API_KEY` from the repository-root `.env` if no local key is configured. Never expose the key in frontend code or commit `.env` files to Git.

## Run Locally

Start the frontend and backend together:

```powershell
npm run dev
```

Open `http://127.0.0.1:5173`. The Vite development server proxies `/api` requests to the Express server on port `3001`.

You can start the services separately when needed:

```powershell
npm run dev:web
npm run dev:server
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run frontend and backend in development mode |
| `npm run dev:web` | Start only the Vite frontend |
| `npm run dev:server` | Start only the Express backend with file watching |
| `npm run build` | Build the frontend and server |
| `npm start` | Run the production server |
| `npm run lint` | Run Oxlint |
| `npm run typecheck:server` | Type-check the backend |
| `npm run preview` | Preview the Vite build |

## Production

Build the application:

```powershell
npm run build
```

Run the built application:

```powershell
npm start
```

The production server serves the built React application and the `/api/translate` endpoint from one process.

Set `PORT` if needed:

```powershell
$env:PORT="5000"
npm start
```

## Translation API

### `POST /api/translate`

Request body:

```json
{
  "text": "Namaste",
  "sourceLanguage": "Hindi",
  "targetLanguage": "English"
}
```

Success response:

```json
{
  "translation": "Hello"
}
```

Validation limits:

- Text: 5,000 characters or fewer
- Language names: 80 characters or fewer
- JSON request size: 20 KB

## Voice Input

Voice input uses the browser Web Speech API. Chrome and Edge generally provide the best support. Choose a listed source language before using the microphone.

Microphone access normally requires:

- `localhost` during local development, or
- HTTPS in production

## Deployment Notes

The build can be deployed as a Node.js application. Configure `OPENAI_API_KEY` as a server environment variable and set `PORT` to the platform's required port.

The API is currently public and does not include authentication or rate limiting. Add both before exposing the application to the public internet.

## License

No license has been declared. Add a `LICENSE` file before using or distributing the project outside personal use.
