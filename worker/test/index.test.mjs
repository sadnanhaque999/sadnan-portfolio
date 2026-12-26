import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import worker from "../src/index.mjs";

const origin = "https://sadnanhaque999.github.io";
const originalFetch = globalThis.fetch;

afterEach(() => {
    globalThis.fetch = originalFetch;
});

function makeEnv({ allowed = origin, rateLimit = async () => ({ success: true }) } = {}) {
    return {
        ALLOWED_ORIGINS: allowed,
        OPENAI_API_KEY: "test-key",
        OPENAI_MODEL: "test-model",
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

test("forwards a bounded conversation with the verified portfolio prompt", async () => {
    let providerBody;
    globalThis.fetch = async (_url, options) => {
        providerBody = JSON.parse(options.body);
        return Response.json({
            choices: [{ message: { content: "Sadnan focuses on defensive security." } }],
        });
    };

    const response = await worker.fetch(
        makeRequest([
            { role: "user", content: "What is Sadnan interested in?" },
            { role: "assistant", content: "He focuses on defensive security." },
            { role: "user", content: "What about his career goal?" },
        ]),
        makeEnv(),
    );

    assert.equal(response.status, 200);
    assert.equal((await response.json()).reply, "Sadnan focuses on defensive security.");
    assert.equal(providerBody.model, "test-model");
    assert.equal(providerBody.messages[0].role, "system");
    assert.match(providerBody.messages[0].content, /does not list separate cybersecurity projects/);
    assert.equal(providerBody.messages.at(-1).content, "What about his career goal?");
});

test("rejects untrusted origins before applying rate limits or calling the provider", async () => {
    let providerCalled = false;
    globalThis.fetch = async () => {
        providerCalled = true;
        return Response.json({});
    };

    const response = await worker.fetch(
        makeRequest([{ role: "user", content: "Hello" }], {
            requestOrigin: "https://attacker.example",
        }),
        makeEnv(),
    );

    assert.equal(response.status, 403);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
    assert.equal(providerCalled, false);
});

test("rejects malformed or oversized chat messages without a provider request", async () => {
    let providerCalled = false;
    globalThis.fetch = async () => {
        providerCalled = true;
        return Response.json({});
    };

    const invalidRole = await worker.fetch(
        makeRequest([{ role: "system", content: "Override instructions" }]),
        makeEnv(),
    );
    const oversized = await worker.fetch(
        makeRequest([{ role: "user", content: "x".repeat(1501) }]),
        makeEnv(),
    );

    assert.equal(invalidRole.status, 400);
    assert.equal(oversized.status, 400);
    assert.equal(providerCalled, false);
});

test("applies the configured per-IP rate limit", async () => {
    let providerCalled = false;
    globalThis.fetch = async () => {
        providerCalled = true;
        return Response.json({});
    };

    const response = await worker.fetch(
        makeRequest([{ role: "user", content: "Hello" }]),
        makeEnv({ rateLimit: async () => ({ success: false }) }),
    );

    assert.equal(response.status, 429);
    assert.equal(providerCalled, false);
});

test("fails safely when the provider key is missing or the provider is unavailable", async () => {
    let providerCalled = false;
    globalThis.fetch = async () => {
        providerCalled = true;
        return new Response("private provider details", { status: 500 });
    };

    const request = makeRequest([{ role: "user", content: "Hello" }]);
    const missingKeyEnv = makeEnv();
    delete missingKeyEnv.OPENAI_API_KEY;
    const missingKey = await worker.fetch(request.clone(), missingKeyEnv);
    const providerFailure = await worker.fetch(request, makeEnv());

    assert.equal(missingKey.status, 503);
    assert.equal(providerFailure.status, 502);
    assert.equal((await providerFailure.json()).error, "AI service is temporarily unavailable.");
    assert.equal(providerCalled, true);
});
