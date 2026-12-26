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

The portfolio includes a lightweight, browser-based chat interface and the existing Cloudflare Worker API. The browser sends the current conversation to `/api/chat`; the Worker adds verified portfolio facts and calls the Cloudflare Workers AI text-generation model `@cf/meta/llama-3.1-8b-instruct-fast`. Its `-fast` variant remained active in Cloudflare's official deprecation catalog. Chat history stays in the current browser session and is not stored by this project on a server.

The portfolio does not list separate cybersecurity projects, education details, certifications, work experience, or named security tools. SADNAN AI is instructed to say when information is not listed rather than inventing it.

### Configure and deploy the AI API

The Worker AI binding is configured in `worker/wrangler.toml`. No OpenAI key, provider API key, or other AI secret is needed. Workers AI has a free daily allocation (currently 10,000 Neurons/day); quotas and availability depend on the Cloudflare account and plan. Keep the account on the Cloudflare Workers Free plan to avoid paid overage, and check Cloudflare's current [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) before deployment. Cloudflare enforces its daily free allowance.

From the repository's `worker` directory, authenticate if needed and deploy the existing Worker:

```sh
npx wrangler whoami
npx wrangler deploy
```

The Worker model, Workers AI binding, allowed GitHub Pages origin, and per-IP limit (10 requests per minute) are configured in `worker/wrangler.toml` and `worker/src/index.mjs`. The Worker also limits each request to 16 KB, 10 conversation messages, 1,500 characters per visitor message, and 450 generated tokens. These request limits control individual calls; Cloudflare's daily Neurons quota controls free-tier usage.

The static site endpoint remains configured through the `sadnan-ai-api` meta tag in the repository-root `index.html`. No website deployment or visual change is needed when only changing the Worker backend.

The rate limit and origin check do not authenticate visitors; the endpoint is public. The origin restriction is a browser CORS control, not a secret.

### Test locally

Run the API tests with Node.js (no project dependencies are required):

```sh
node --test worker/test/index.test.mjs
```

For an end-to-end local chat test, temporarily add the static site's local origin such as `http://localhost:8000` to `ALLOWED_ORIGINS` in `worker/wrangler.toml`, and run `npx wrangler dev` from `worker`. Serve the site on that origin and temporarily set the meta tag to `http://localhost:8787/api/chat`. Restore the production origin and Worker URL before publishing.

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
# Sadnan Haque | MD Sadnan Haque — Cybersecurity Portfolio

**Live Website:** https://github.io  
**Author:** MD. Sadnan Haque (Sadnan Haque)  
**Location:** Bangladesh  
**Focus:** Cybersecurity Analysis & SOC Operations  

## Overview
This repository hosts the official personal portfolio of **Sadnan Haque** (**MD Sadnan Haque**). Built with an interactive Cyber Operations theme, it showcases my defensive security foundation, technical skills, career roadmap, and an embedded assistant (`SADNAN AI`) for visitors and recruiters.

## Key Sections
* **Hero & Identity Matrix:** Introduces MD. Sadnan Haque as a Security Analyst and aspiring SOC operator in Bangladesh.
* **Learning Journey:** Tracks progression from initial curiosity to networking, operating-system hardening, and log analysis.
* **Technical Arsenal:** Covers Networking, Linux, Windows Security, PowerShell, Security Fundamentals, Threat Analysis, and Security Operations.
* **Career Roadmap:** Outlines growth from Security Analyst to SOC Analyst, Security Engineer, and Cybersecurity Expert.

## Tech Stack & SEO
* Built with semantic HTML5, CSS3, and JavaScript hosted on GitHub Pages.
* Configured with Open Graph tags, JSON-LD `Person` Schema, `robots.txt`, and `sitemap.xml`.
