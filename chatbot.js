(() => {
    "use strict";

    const root = document.getElementById("sadnanAi");
    const panel = document.getElementById("sadnanAiPanel");
    const launcher = document.getElementById("sadnanAiLauncher");
    const closeButton = document.getElementById("sadnanAiClose");
    const clearButton = document.getElementById("sadnanAiClear");
    const messagesElement = document.getElementById("sadnanAiMessages");
    const suggestions = document.getElementById("sadnanAiSuggestions");
    const form = document.getElementById("sadnanAiForm");
    const input = document.getElementById("sadnanAiInput");
    const sendButton = document.getElementById("sadnanAiSend");
    const apiUrl = document.querySelector('meta[name="sadnan-ai-api"]')?.content.trim();
    const storageKey = "sadnan-ai-conversation-v1";
    const maxInputLength = 1500;
    const maxHistoryMessages = 10;
    const welcomeMessage =
        "Hey! 👋 I'm SADNAN AI, your personal guide to Sadnan's cybersecurity universe. Ask me anything about his skills, projects, or cybersecurity journey!";
    const conversation = readConversation();
    let pending = false;

    function readConversation() {
        try {
            const saved = JSON.parse(sessionStorage.getItem(storageKey) || "[]");

            if (
                Array.isArray(saved) &&
                saved.length <= 20 &&
                saved.every(
                    (message) =>
                        message &&
                        (message.role === "user" || message.role === "assistant") &&
                        typeof message.content === "string" &&
                    message.content.length <=
                        (message.role === "user" ? maxInputLength : 6000),
                )
            ) {
                return saved;
            }
        } catch (error) {
            console.warn("SADNAN AI session history is unavailable.", error);
        }

        return [];
    }

    function saveConversation() {
        try {
            sessionStorage.setItem(storageKey, JSON.stringify(conversation.slice(-20)));
        } catch (error) {
            console.warn("SADNAN AI could not save this session's conversation.", error);
        }
    }

    function appendMessage(role, content) {
        const message = document.createElement("div");
        message.className =
            role === "user"
                ? "sadnan-ai__message sadnan-ai__message--user"
                : "sadnan-ai__message";
        message.textContent = "";
        appendTextWithLinks(message, content);
        messagesElement.append(message);
        messagesElement.scrollTop = messagesElement.scrollHeight;
        return message;
    }

    function appendTextWithLinks(container, text) {
        const urlPattern = /https?:\/\/[^\s<>]+/gi;
        let lastIndex = 0;
        let match;

        while ((match = urlPattern.exec(text)) !== null) {
            const candidate = match[0];
            const trailingPunctuation = candidate.match(/[.,!?;:)\]}]+$/)?.[0] || "";
            const linkText = candidate.slice(0, candidate.length - trailingPunctuation.length);

            container.append(document.createTextNode(text.slice(lastIndex, match.index)));

            try {
                const url = new URL(linkText);
                if (url.protocol === "https:" || url.protocol === "http:") {
                    const link = document.createElement("a");
                    link.href = url.href;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.textContent = linkText;
                    container.append(link);
                } else {
                    container.append(document.createTextNode(linkText));
                }
            } catch {
                container.append(document.createTextNode(linkText));
            }

            container.append(document.createTextNode(trailingPunctuation));
            lastIndex = match.index + candidate.length;
        }

        container.append(document.createTextNode(text.slice(lastIndex)));
    }

    function showTypingIndicator() {
        const indicator = document.createElement("div");
        indicator.className = "sadnan-ai__typing";
        indicator.setAttribute("role", "status");
        indicator.setAttribute("aria-label", "SADNAN AI is typing");

        for (let index = 0; index < 3; index += 1) {
            indicator.append(document.createElement("span"));
        }

        messagesElement.append(indicator);
        messagesElement.scrollTop = messagesElement.scrollHeight;
        return indicator;
    }

    function renderConversation() {
        messagesElement.replaceChildren();

        if (conversation.length === 0) {
            appendMessage("assistant", welcomeMessage);
            return;
        }

        conversation.forEach(({ role, content }) => appendMessage(role, content));
    }

    function setPending(value) {
        pending = value;
        sendButton.disabled = value;
        clearButton.disabled = value;
        input.disabled = value;
        form.setAttribute("aria-busy", String(value));
    }

    function getRecentMessages() {
        const selected = [];
        let characterCount = 0;
        let byteCount = 0;

        for (let index = conversation.length - 1; index >= 0; index -= 1) {
            const message = conversation[index];
            const messageBytes = new TextEncoder().encode(message.content).byteLength;
            if (
                selected.length === maxHistoryMessages ||
                characterCount + message.content.length > 6000 ||
                byteCount + messageBytes > 12000
            ) {
                break;
            }

            selected.push(message);
            characterCount += message.content.length;
            byteCount += messageBytes;
        }

        return selected.reverse();
    }

    function openChat() {
        if (root.classList.contains("is-open")) return;
        root.classList.add("is-open");
        launcher.setAttribute("aria-expanded", "true");
        panel.setAttribute("aria-hidden", "false");
        panel.inert = false;
        input.focus();
    }

    function closeChat() {
        if (!root.classList.contains("is-open")) return;
        root.classList.remove("is-open");
        launcher.setAttribute("aria-expanded", "false");
        panel.setAttribute("aria-hidden", "true");
        panel.inert = true;
        launcher.focus();
    }

    async function sendMessage(text) {
        const content = text.trim();
        if (pending || !content || content.length > maxInputLength) return;

        suggestions.hidden = true;
        conversation.push({ role: "user", content });
        conversation.splice(0, Math.max(0, conversation.length - 20));
        appendMessage("user", content);
        saveConversation();
        input.value = "";
        input.style.height = "auto";
        setPending(true);
        const typingIndicator = showTypingIndicator();

        try {
            if (!apiUrl) {
                throw new Error("not-configured");
            }

            const endpoint = new URL(apiUrl);
            if (
                (endpoint.protocol !== "https:" &&
                    !(endpoint.protocol === "http:" && endpoint.hostname === "localhost")) ||
                endpoint.username ||
                endpoint.password
            ) {
                throw new Error("not-configured");
            }

            const response = await fetch(endpoint.href, {
                method: "POST",
                mode: "cors",
                credentials: "omit",
                cache: "no-store",
                referrerPolicy: "no-referrer",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: getRecentMessages(),
                }),
                signal: AbortSignal.timeout(25000),
            });

            if (!response.ok) {
                throw new Error(
                    response.status === 429
                        ? "rate-limited"
                        : response.status === 504
                          ? "timeout"
                          : "request-failed",
                );
            }

            const data = await response.json();
            if (typeof data.reply !== "string" || !data.reply.trim()) {
                throw new Error("invalid-response");
            }

            typingIndicator.remove();
            conversation.push({ role: "assistant", content: data.reply.trim() });
            conversation.splice(0, Math.max(0, conversation.length - 20));
            appendMessage("assistant", data.reply.trim());
            saveConversation();
        } catch (error) {
            typingIndicator.remove();
            let message =
                "I couldn't reach the AI service just now. Please try again in a moment.";

            if (error.message === "not-configured") {
                message =
                    "My secure AI service hasn't been configured yet. Please check back soon.";
            } else if (error.message === "rate-limited") {
                message =
                    "That's a lot of questions in a short time. Please wait a moment and try again.";
            } else if (error.message === "timeout") {
                message = "The AI response took too long. Please try again.";
            } else if (error.name === "TimeoutError" || error.name === "AbortError") {
                message = "That took too long to answer. Please try again.";
            }

            appendMessage("assistant", message);
        } finally {
            setPending(false);
            if (root.classList.contains("is-open")) input.focus();
        }
    }

    renderConversation();
    suggestions.hidden = conversation.length > 0;

    launcher.addEventListener("click", openChat);
    closeButton.addEventListener("click", closeChat);

    clearButton.addEventListener("click", () => {
        if (pending) return;
        conversation.length = 0;
        try {
            sessionStorage.removeItem(storageKey);
        } catch (error) {
            console.warn("SADNAN AI could not clear this session's saved conversation.", error);
        }
        suggestions.hidden = false;
        renderConversation();
        input.focus();
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        sendMessage(input.value);
    });

    input.addEventListener("input", () => {
        input.style.height = "auto";
        input.style.height = Math.min(input.scrollHeight, 100) + "px";
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            form.requestSubmit();
        }
    });

    suggestions.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;

        const questions = {
            "About Sadnan": "Who is Sadnan?",
            "View projects": "What projects has Sadnan built?",
            "Technical skills": "What are Sadnan's technical skills?",
            "Career goals": "What is Sadnan's career goal?",
            "Contact Sadnan": "How can I contact Sadnan?",
        };
        const question = questions[button.textContent.trim()];
        if (question) sendMessage(question);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && root.classList.contains("is-open")) {
            closeChat();
        }
    });
        // Connect all 8 Technical Arsenal cards to SADNAN AI

    const arsenalQuestions = {
        "Networking": "What is computer networking?",
        "Linux": "What is Linux?",
        "Windows Security": "What is Windows Security?",
        "PowerShell": "What is PowerShell?",
        "Security Fundamentals": "What are cybersecurity fundamentals?",
        "Threat Analysis": "What is threat analysis?",
        "Security Operations": "What is a Security Operations Center?",
        "Continuous Learning": "Why is continuous learning important in cybersecurity?"
    };

    document.querySelectorAll("#skills .skill-card").forEach((card) => {
        const title = card.querySelector("h3")?.textContent.trim();
        const question = arsenalQuestions[title];

        if (!question) return;

        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", `Ask SADNAN AI about ${title}`);

        function activateCard() {
            openChat();
            sendMessage(question);
        }

        card.addEventListener("click", activateCard);

        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                activateCard();
            }
        });
    });
})();
