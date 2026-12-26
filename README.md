# 🛡️ MD. Sadnan Haque

## Security Analyst | Cybersecurity Enthusiast

Welcome to my cybersecurity portfolio repository.

## 🌐 Live Website

Visit my portfolio:

https://sadnanhaque999.github.io/sadnan-portfolio/

## 👨‍💻 About Me

I am MD. Sadnan Haque, a self-learning cybersecurity enthusiast from Bangladesh. I am focused on Security Analysis, Linux, Networking, Threat Analysis, and Security Operations.

## 🚀 Skills

- Networking
- Linux
- Windows Security
- PowerShell
- Security Fundamentals
- Threat Analysis
- Security Operations
- Continuous Learning

## 🎯 Career Goal

My goal is to become a Security Analyst and eventually grow into a Cybersecurity Expert.

## 🛠 Technologies Used

- HTML5
- CSS3
- JavaScript
- Three.js

## 📧 Contact

Email: sadnanhaque999@gmail.com

## 🤖 SADNAN AI Chatbot

The portfolio includes a lightweight, browser-based chat interface and a separate Cloudflare Worker API. The browser sends the current conversation to the Worker; the Worker adds verified portfolio facts and securely calls OpenAI's documented [Chat Completions API](https://platform.openai.com/docs/api-reference/chat/create). The portfolio remains a static GitHub Pages site. Chat history stays in the current browser session and is not stored by this project on a server.

The portfolio does not list separate cybersecurity projects, education details, certifications, work experience, or named security tools. SADNAN AI is instructed to say when information is not listed rather than inventing it.

### Configure and deploy the AI API

1. Create an OpenAI API key and review the current [OpenAI API pricing](https://openai.com/api/pricing/). API usage is billed separately and is not assumed to be free.
2. Install/use the [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) and authenticate with `npx wrangler login`.
3. From the repository's `worker` directory, save the provider key as a Worker secret and deploy:

   ```sh
   npx wrangler secret put OPENAI_API_KEY
   npx wrangler deploy
   ```

   The Worker model (`gpt-4o-mini`), allowed GitHub Pages origin, and per-IP limit (10 requests per minute) are in `worker/wrangler.toml`. Adjust `ALLOWED_ORIGINS` there if the site uses another origin. The Worker also limits each request to 16 KB, 10 conversation messages, 1,500 characters per visitor message, and 450 generated tokens.
4. Copy the deployed Worker URL and set the `sadnan-ai-api` meta tag in `index.html` to its `/api/chat` endpoint. For example:

   ```html
   <meta name="sadnan-ai-api" content="https://sadnan-ai-api.YOUR-SUBDOMAIN.workers.dev/api/chat" />
   ```

5. Publish the updated static site to GitHub Pages. Until the endpoint is configured, the chat reports that its secure AI service is not configured; it does not simulate AI responses.

Cloudflare Worker usage and OpenAI token usage may incur charges depending on the selected plans and current pricing. Check both providers' pricing and usage dashboards before launch. The rate limit helps control costs but is not authentication; the endpoint is public, and its origin check is a browser restriction rather than a secret.

### Test locally

Run the API tests with Node.js (no project dependencies are required):

```sh
node --test worker/test/index.test.mjs
```

For an end-to-end local chat test, create `worker/.dev.vars` (this file is ignored by Git) with `OPENAI_API_KEY=your-key`, temporarily add the static site's local origin such as `http://localhost:8000` to `ALLOWED_ORIGINS` in `worker/wrangler.toml`, and run `npx wrangler dev` from `worker`. Serve the site on that origin and temporarily set the meta tag to `http://localhost:8787/api/chat`. Restore the production origin and Worker URL before publishing. Requests are sent to OpenAI; do not enter sensitive information.

## 🌟 Portfolio Features

- Futuristic Cybersecurity Design
- Interactive User Interface
- Animated Effects
- Responsive Layout
- Modern Security-Themed Branding

## 📄 License

This project is licensed under the MIT License.

---

⭐ If you like this project, feel free to star this repository.
