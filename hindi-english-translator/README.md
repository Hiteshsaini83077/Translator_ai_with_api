# Bhasha — Multilingual Translator

A React + Vite frontend with an Express/Node.js backend that translates text between a broad list of languages using the OpenAI Responses API. You can also enter a language name that is not listed.

Voice input uses the browser's speech-recognition feature. Choose the spoken language first; speech recognition availability and language coverage depend on the browser and operating system. Final recognized speech is translated automatically.

## Setup

From this project folder, install dependencies:

```powershell
npm install
```

The backend reads `OPENAI_API_KEY` from this project's `.env`, or from the parent project's `.env` if the local one is absent. If neither has a key, copy `.env.example` to `.env` and add your key. Keep it on the server; do not put it in frontend variables.

## Run locally

```powershell
npm run dev
```

This starts both the backend and React frontend. Open the Vite URL printed in the terminal, usually `http://127.0.0.1:5173`.

## Validate

```powershell
npm run build
npm run typecheck:server
```

## Deploy to AWS Elastic Beanstalk

The production build contains both the React site and Node API, so they can be deployed as one Node.js web application.

1. Build the production files:

   ```powershell
   npm run build
   ```

2. From this project folder, create an Elastic Beanstalk source bundle. This intentionally excludes `.env` and `node_modules`:

   ```powershell
   Compress-Archive -Path package.json,package-lock.json,server,dist,dist-server -DestinationPath ..\bhasha-deploy.zip -Force
   ```

3. In the AWS Console, open **Elastic Beanstalk** and create an application with a **Web server environment**. Choose the latest supported Node.js LTS platform and a **Single instance** environment to start.
4. Upload `bhasha-deploy.zip` as the application code and create the environment.
5. In the environment's **Configuration → Software → Environment properties**, set:
   - `OPENAI_API_KEY` to your OpenAI key
   - `PORT` to `5000` (Elastic Beanstalk's default Node.js proxy port)
6. Wait until the environment is healthy, then open its environment URL and test a translation.

Elastic Beanstalk resources are billable; review current pricing before creating the environment. The default environment URL may not provide HTTPS. Browser microphone access generally requires HTTPS, so to use voice input in production, configure a custom domain and TLS certificate. The translation API is public and has no authentication or rate limiting, so add those before sharing the URL broadly.

AWS App Runner is no longer available to new customers. See the [AWS App Runner availability notice](https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html).
