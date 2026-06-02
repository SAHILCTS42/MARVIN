# MARVIN Prompt Guide

Enterprise AI prompt guide with SharePoint document search.

## Project structure

```
marvin-guide/
├── api/
│   └── search.js        # Serverless function — proxies SharePoint search
├── public/
│   └── index.html       # Frontend
├── package.json
├── vercel.json
└── README.md
```

## Deploy to Vercel (step by step)

### 1. Push to GitHub
- Create a new GitHub repo (public or private)
- Push this entire `marvin-guide/` folder as the repo root

### 2. Connect to Vercel
- Go to https://vercel.com and sign in with GitHub
- Click **Add New Project** → import your repo
- Leave all build settings as default → click **Deploy**

### 3. Add environment variables
In your Vercel project → **Settings → Environment Variables**, add:

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (from console.anthropic.com) |
| `MARVIN_PASSWORD` | A password you'll share with your peers |

Click **Save** then **Redeploy** (Deployments tab → ... → Redeploy).

### 4. Connect Microsoft 365 MCP
The SharePoint search uses the Microsoft 365 MCP server. Your Anthropic API key
must have access to MCP servers, and the M365 connector must be authorised.
If search returns empty results, check that your API key has MCP beta access.

### 5. Share with peers
- Give peers your Vercel URL: `https://your-project.vercel.app`
- Give them the `MARVIN_PASSWORD` you set above
- They enter the password once per session to unlock SharePoint search

## Local development

No build step needed. Open `public/index.html` directly in a browser for the
full site (SharePoint search won't work locally without the API route).
