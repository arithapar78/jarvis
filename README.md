# JARVIS

Install Node.js 22 or 24 from https://nodejs.org. Extract the whole ZIP. Open the Jarvis folder in a code editor and edit .env (show hidden files or copy .env.example to .env if needed). Keep keys private.

- GROQ_API_KEY from https://console.groq.com/keys enables chat.
- FISH_AUDIO_API_KEY from https://fish.audio/ enables speech. For a specific voice, enter its model ID in FISH_VOICE_ID. Use a voice you have permission to use. Fish requests are locked to s3-pro-free under fair-use limits, even if an old .env specifies a paid model. Open the voice menu and choose Copy Model Id.
- Save, open a terminal in this folder and run npm start. Open http://localhost:3000 in Chrome. Restart after editing .env. No npm install needed. Use Ctrl+C to stop.
- Edit public/index.html for the interface and browser behavior. api/jarvis.js contains the server prompt and provider calls. Never paste secrets into HTML.
- Mic uses browser dictation and may send audio to the browser's speech service. Review the text and press Send. Voice reads new replies using Fish Audio (first 1800 characters) or browser speech. Groq receives chat and recent context. Clear removes visible history and the in-memory Google token. Reload to end the password session. Dashboard telemetry is simulated.

## Google Calendar

New event works without OAuth. With Groq try “Schedule piano practice tomorrow at 4 pm for 30 minutes”. Check the date and time in your device timezone, open the draft and click Save in Google Calendar.

For Agenda, enable Google Calendar API at https://console.cloud.google.com/ and configure Google Auth Platform branding and audience. Add yourself as a test user if in testing. Add the calendar.events.readonly scope. Create a Web application OAuth client with http://localhost:3000 as an authorized JavaScript origin. Put the client ID only in GOOGLE_CLIENT_ID and restart. Click Agenda and grant access. The browser displays up to eight upcoming primary calendar events. Event listings go directly from Google to the browser and are excluded from chat context. Click Agenda again after authorization expires.

## Optional Vercel hosting

Import the Jarvis folder as a private Git repository, excluding .env. Choose Other, no build command, output directory public. Keep api at the project root. Set the same variables in Project Settings → Environment Variables, including a long unique JARVIS_PASSWORD. Redeploy and click Unlock in the dashboard. Add your exact HTTPS site origin to the Google web client. Use deployment protection for private access and configure provider spending limits. The password protects API usage only. The static dashboard is public unless deployment protection is enabled. This personal app has no rate limiter.

If both Google OAuth client variables exist, JARVIS prefers GOOGLE_CLIENT_ID_2. Set variables on the Vercel project that serves JARVIS and redeploy.
