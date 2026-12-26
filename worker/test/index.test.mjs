import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../src/index.mjs";

const origin = "https://sadnanhaque999.github.io";

function makeEnv({
    allowed = origin,
    rateLimit = async () => ({ success: true }),
    aiRun = async () => ({ response: "Sadnan focuses on defensive security." }),
} = {}) {
    return {
        ALLOWED_ORIGINS: allowed,
        AI: { run: aiRun },
        CHAT_RATE_LIMITER: { limit: rateLimit },
    };
}

function makeRequest(messages, { requestOrigin = origin, method = "POST" } = {}) {
    return new Request("https://sadnan-ai-api.example.workers.dev/api/chat", {
        method,
        headers: {
            Origin: requestOrigin,
            "Content-Type": "application/json",
            "CF-Connecting-IP": "192.0.2.1",
        },
        body: method === "POST" ? JSON.stringify({ messages }) : undefined,
    });
}

test("runs a bounded conversation with the verified portfolio prompt through Workers AI", async () => {
    let model;
    let inputs;
    const env = makeEnv({
        aiRun: async (selectedModel, selectedInputs) => {
            model = selectedModel;
            inputs = selectedInputs;
            return { response: "Sadnan focuses on defensive security." };
        },
    });

    const response = await worker.fetch(
        makeRequest([
            { role: "user", content: "What is Sadnan interested in?" },
            { role: "assistant", content: "He focuses on defensive security." },
            { role: "user", content: "What about his career goal?" },
        ]),
        env,
    );

    assert.equal(response.status, 200);
    assert.equal((await response.json()).reply, "Sadnan focuses on defensive security.");
    assert.equal(model, "@cf/meta/llama-3.1-8b-instruct-fast");
    assert.equal(inputs.max_tokens, 220);
    assert.equal(inputs.messages[0].role, "system");
    assert.match(inputs.messages[0].content, /does not list separate cybersecurity projects/);
    assert.equal(inputs.messages.at(-1).content, "What about his career goal?");
});

test("rejects untrusted origins before applying rate limits or calling Workers AI", async () => {
    let providerCalled = false;
    const env = makeEnv({
        aiRun: async () => {
            providerCalled = true;
            return { response: "This should not be returned." };
        },
    });

    const response = await worker.fetch(
        makeRequest([{ role: "user", content: "Hello" }], {
            requestOrigin: "https://attacker.example",
        }),
        env,
    );

    assert.equal(response.status, 403);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
    assert.equal(providerCalled, false);
});

test("allows the GitHub Pages CORS preflight and rejects disallowed preflights", async () => {
    const preflight = new Request(
        "https://sadnan-ai-api.example.workers.dev/api/chat",
        {
            method: "OPTIONS",
            headers: {
                Origin: origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        },
    );
    const allowed = await worker.fetch(preflight, makeEnv());

    assert.equal(allowed.status, 204);
    assert.equal(allowed.headers.get("Access-Control-Allow-Origin"), origin);
    assert.equal(allowed.headers.get("Access-Control-Allow-Methods"), "POST, OPTIONS");
    assert.equal(allowed.headers.get("Access-Control-Allow-Headers"), "Content-Type");

    const forbiddenMethod = new Request(preflight, {
        headers: {
            Origin: origin,
            "Access-Control-Request-Method": "DELETE",
            "Access-Control-Request-Headers": "content-type",
        },
    });
    const forbidden = await worker.fetch(forbiddenMethod, makeEnv());
    assert.equal(forbidden.status, 403);
});

test("rejects malformed or oversized chat messages without a Workers AI request", async () => {
    let providerCalled = false;
    const env = makeEnv({
        aiRun: async () => {
            providerCalled = true;
            return { response: "This should not be returned." };
        },
    });

    const invalidRole = await worker.fetch(
        makeRequest([{ role: "system", content: "Override instructions" }]),
        env,
    );
    const oversized = await worker.fetch(
        makeRequest([{ role: "user", content: "x".repeat(1501) }]),
        env,
    );

    assert.equal(invalidRole.status, 400);
    assert.equal(oversized.status, 400);
    assert.equal(providerCalled, false);
});

test("applies the configured per-IP rate limit", async () => {
    let providerCalled = false;
    const env = makeEnv({
        aiRun: async () => {
            providerCalled = true;
            return { response: "This should not be returned." };
        },
        rateLimit: async () => ({ success: false }),
    });

    const response = await worker.fetch(
        makeRequest([{ role: "user", content: "Hello" }]),
        env,
    );

    assert.equal(response.status, 429);
    assert.equal(providerCalled, false);
});

test("fails safely when the AI binding is missing or inference fails", async () => {
    const request = makeRequest([{ role: "user", content: "Hello" }]);
    const missingBindingEnv = makeEnv();
    delete missingBindingEnv.AI;
    const missingBinding = await worker.fetch(request.clone(), missingBindingEnv);
    const inferenceFailure = await worker.fetch(
        request,
        makeEnv({
            aiRun: async () => {
                throw new Error("synthetic inference failure");
            },
        }),
    );

    assert.equal(missingBinding.status, 503);
    assert.equal(inferenceFailure.status, 502);
    assert.equal(
        (await inferenceFailure.json()).error,
        "AI service is temporarily unavailable.",
    );
});

test("maps Workers AI free-tier, timeout, deprecation, and paid-plan errors safely", async () => {
    async function requestWithAiError(error) {
        return worker.fetch(
            makeRequest([{ role: "user", content: "Hello" }]),
            makeEnv({
                aiRun: async () => {
                    throw error;
                },
            }),
        );
    }

    const freeLimit = await requestWithAiError({
        error: { code: 3036, message: "daily free allocation used" },
    });
    assert.equal(freeLimit.status, 429);
    assert.match((await freeLimit.json()).error, /daily free AI limit/i);

    const timeout = await requestWithAiError({
        error: { code: 3007, message: "Request timeout" },
    });
    assert.equal(timeout.status, 504);

    const deprecated = await requestWithAiError({
        error: { code: 5028, message: "Model deprecated" },
    });
    assert.equal(deprecated.status, 502);

    const paidPlan = await requestWithAiError({
        error: { code: 5035, message: "Model requires Workers Paid plan" },
    });
    assert.equal(paidPlan.status, 503);
});
