const researchForm = document.getElementById("research-form");
const researchQuestion = document.getElementById("research-question");
const researchResult = document.getElementById("research-result");
const researchMeta = document.getElementById("research-meta");
const researchFeedback = document.getElementById("research-feedback");
const researchSubmit = document.getElementById("research-submit");
const fillExampleButton = document.getElementById("fill-example");
const copyReportButton = document.getElementById("copy-report");
const exportReportButton = document.getElementById("export-report");
const themeToggleButton = document.getElementById("theme-toggle");

const chatForm = document.getElementById("chat-form");
const sessionIdInput = document.getElementById("session-id");
const chatMessage = document.getElementById("chat-message");
const chatLog = document.getElementById("chat-log");
const chatMeta = document.getElementById("chat-meta");
const chatFeedback = document.getElementById("chat-feedback");
const chatSubmit = document.getElementById("chat-submit");
const clearChatButton = document.getElementById("clear-chat");

const apiStatus = document.getElementById("api-status");
const providerSummary = document.getElementById("provider-summary");
const providerSelect = document.getElementById("provider-select");
const modelSelect = document.getElementById("model-select");
const maxSourcesSelect = document.getElementById("max-sources");
const providerNote = document.getElementById("provider-note");
const refreshProvidersButton = document.getElementById("refresh-providers");

const quickChips = Array.from(document.querySelectorAll(".quick-chip"));
const promptChips = Array.from(document.querySelectorAll(".prompt-chip"));

const exampleQuestion = "What are the trade-offs between vector databases and relational search for enterprise retrieval systems?";
const storageKeys = {
    provider: "smart-research-provider",
    model: "smart-research-model",
    maxSources: "smart-research-max-sources",
    sessionId: "smart-research-session-id",
    report: "smart-research-report",
    theme: "smart-research-theme",
};

let providerCatalog = [];
let currentReportPayload = null;

fillExampleButton.addEventListener("click", () => {
    researchQuestion.value = exampleQuestion;
    researchQuestion.focus();
});

quickChips.forEach((button) => {
    button.addEventListener("click", () => {
        researchQuestion.value = button.dataset.question || "";
        researchQuestion.focus();
    });
});

promptChips.forEach((button) => {
    button.addEventListener("click", () => {
        chatMessage.value = button.dataset.chatPrompt || "";
        chatMessage.focus();
    });
});

function setFeedback(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("error", isError);
}

function applyTheme(theme) {
    const resolvedTheme = theme === "dark" ? "dark" : "light";
    document.body.dataset.theme = resolvedTheme;
    themeToggleButton.textContent = resolvedTheme === "dark" ? "Light mode" : "Dark mode";
    themeToggleButton.setAttribute("aria-pressed", String(resolvedTheme === "dark"));
    localStorage.setItem(storageKeys.theme, resolvedTheme);
}

function restoreTheme() {
    const savedTheme = localStorage.getItem(storageKeys.theme);
    if (savedTheme) {
        applyTheme(savedTheme);
        return;
    }

    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function renderList(items, asLinks = false) {
    if (!items || items.length === 0) {
        return "<p>No items available.</p>";
    }

    return `<ul>${items.map((item) => {
        if (asLinks) {
            return `<li><a href="${escapeHtml(item)}" target="_blank" rel="noreferrer">${escapeHtml(item)}</a></li>`;
        }
        return `<li>${escapeHtml(item)}</li>`;
    }).join("")}</ul>`;
}

function renderParagraph(value) {
    return `<pre>${escapeHtml(value || "")}</pre>`;
}

function renderReportLoading() {
    researchMeta.classList.add("is-loading");
    researchResult.classList.add("is-loading");
    researchMeta.innerHTML = `
        <div class="loading-block">
            <div class="loading-line medium"></div>
            <div class="loading-line short"></div>
        </div>
    `;
    researchResult.innerHTML = `
        <div class="loading-block">
            <div class="loading-line short"></div>
            <div class="loading-line"></div>
            <div class="loading-line"></div>
            <div class="loading-line medium"></div>
            <div class="loading-pill"></div>
        </div>
    `;
}

function renderMeta(meta) {
    researchMeta.classList.remove("is-loading");
    if (!meta) {
        researchMeta.innerHTML = '<div class="empty-state">Run a report to inspect provider, model, fallback status, and source coverage.</div>';
        return;
    }

    const fallbackLabel = meta.fallback_used ? `Yes (${(meta.fallback_stages || []).join(", ") || "auto"})` : "No";
    researchMeta.innerHTML = `
        <div class="meta-grid">
            <div class="meta-item"><span class="meta-label">Provider</span><div class="meta-value">${escapeHtml(meta.provider || "n/a")}</div></div>
            <div class="meta-item"><span class="meta-label">Model</span><div class="meta-value">${escapeHtml(meta.model || "n/a")}</div></div>
            <div class="meta-item"><span class="meta-label">Fallback Used</span><div class="meta-value">${escapeHtml(fallbackLabel)}</div></div>
            <div class="meta-item"><span class="meta-label">Source Count</span><div class="meta-value">${escapeHtml(meta.source_count ?? 0)}</div></div>
        </div>
        ${meta.fallback_reason ? `<p class="provider-note">${escapeHtml(meta.fallback_reason)}</p>` : ""}
        ${(meta.topics || []).length ? `<div class="topic-list">${meta.topics.map((topic) => `<span class="topic-chip">${escapeHtml(topic)}</span>`).join("")}</div>` : ""}
    `;
}

function renderReport(payload) {
    researchResult.classList.remove("is-loading");
    const report = payload?.report || payload;
    const sections = [
        ["Abstract", report.abstract],
        ["Introduction", report.introduction],
        ["Methodology", report.methodology],
        ["Comparative Analysis", report.comparative_analysis],
        ["Conclusion", report.conclusion],
    ];

    const html = [`<div class="report-section"><h3>${escapeHtml(report.title || "Research Report")}</h3></div>`];

    sections.forEach(([label, value]) => {
        if (!value) {
            return;
        }
        html.push(`<section class="report-section"><h3>${escapeHtml(label)}</h3>${renderParagraph(value)}</section>`);
    });

    html.push(`<section class="report-section"><h3>Key Findings</h3>${renderList(report.key_findings || [])}</section>`);
    html.push(`<section class="report-section"><h3>References</h3>${renderList(report.references || [], true)}</section>`);

    researchResult.innerHTML = html.join("");
    renderMeta(payload.meta);
}

function appendChatBubble(role, content) {
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${role}`;
    bubble.textContent = content;
    chatLog.appendChild(bubble);
    chatLog.scrollTop = chatLog.scrollHeight;
    return bubble;
}

function appendChatLoader() {
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble assistant loading";
    bubble.innerHTML = '<span class="visually-hidden">Loading response</span><span class="loading-dots"><span></span><span></span><span></span></span>';
    chatLog.appendChild(bubble);
    chatLog.scrollTop = chatLog.scrollHeight;
    return bubble;
}

function renderChatMeta(meta) {
    if (!meta) {
        chatMeta.innerHTML = '<span class="status-pill secondary">No messages sent yet</span>';
        return;
    }

    const pills = [
        `<span class="status-pill good">${escapeHtml(meta.provider || "local")}</span>`,
        `<span class="status-pill secondary">${escapeHtml(meta.model || "fallback")}</span>`,
    ];

    if (meta.fallback_used) {
        pills.push(`<span class="status-pill warning">Fallback: ${escapeHtml((meta.fallback_stages || []).join(", ") || "yes")}</span>`);
    }

    chatMeta.innerHTML = pills.join("");
}

function selectedProviderDefinition() {
    return providerCatalog.find((item) => item.provider === providerSelect.value) || null;
}

function updateModelOptions(preferredModel) {
    const definition = selectedProviderDefinition();
    modelSelect.innerHTML = "";

    if (!definition) {
        providerNote.textContent = "No provider metadata available.";
        return;
    }

    definition.models.forEach((model) => {
        const option = document.createElement("option");
        option.value = model;
        option.textContent = model;
        modelSelect.appendChild(option);
    });

    const nextModel = preferredModel && definition.models.includes(preferredModel)
        ? preferredModel
        : definition.default_model;

    modelSelect.value = nextModel;
    providerNote.textContent = definition.available
        ? `${definition.label} is configured. Default model: ${definition.default_model}.`
        : `${definition.label} is not configured, so requests may fall back locally.`;

    localStorage.setItem(storageKeys.provider, providerSelect.value);
    localStorage.setItem(storageKeys.model, modelSelect.value);
}

function populateProviders(payload) {
    providerCatalog = payload.providers || [];
    providerSelect.innerHTML = "";

    providerCatalog.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.provider;
        option.textContent = `${item.label}${item.available ? "" : " (fallback only)"}`;
        providerSelect.appendChild(option);
    });

    const savedProvider = localStorage.getItem(storageKeys.provider);
    const selectedProvider = providerCatalog.some((item) => item.provider === savedProvider)
        ? savedProvider
        : (payload.default_provider || providerCatalog[0]?.provider || "openai");

    providerSelect.value = selectedProvider;
    updateModelOptions(localStorage.getItem(storageKeys.model));

    const availableProviders = providerCatalog.filter((item) => item.available).map((item) => item.label);
    providerSummary.textContent = availableProviders.length
        ? `Available: ${availableProviders.join(", ")}`
        : "No providers configured, fallback mode only";
}

async function fetchProviders() {
    const response = await fetch("/providers");
    const payload = await response.json();
    populateProviders(payload);
}

async function fetchHealth() {
    try {
        const response = await fetch("/health");
        const data = await response.json();
        const configuredCount = (data.providers || []).filter((item) => item.available).length;
        apiStatus.textContent = configuredCount > 0 ? "API online, providers ready" : "API online, fallback mode active";
        apiStatus.className = `status-pill ${configuredCount > 0 ? "good" : "warning"}`;
    } catch (error) {
        apiStatus.textContent = "Backend unavailable";
        apiStatus.className = "status-pill warning";
        providerSummary.textContent = "Could not load providers";
    }
}

function currentLLMSettings() {
    return {
        provider: providerSelect.value,
        model: modelSelect.value,
        max_sources: Number(maxSourcesSelect.value || 5),
    };
}

function persistSettings() {
    localStorage.setItem(storageKeys.provider, providerSelect.value);
    localStorage.setItem(storageKeys.model, modelSelect.value);
    localStorage.setItem(storageKeys.maxSources, maxSourcesSelect.value);
    localStorage.setItem(storageKeys.sessionId, sessionIdInput.value);
}

function restoreSettings() {
    const savedSources = localStorage.getItem(storageKeys.maxSources);
    const savedSessionId = localStorage.getItem(storageKeys.sessionId);
    if (savedSources) {
        maxSourcesSelect.value = savedSources;
    }
    if (savedSessionId) {
        sessionIdInput.value = savedSessionId;
    }
}

function saveReport(payload) {
    currentReportPayload = payload;
    localStorage.setItem(storageKeys.report, JSON.stringify(payload));
}

function restoreReport() {
    const raw = localStorage.getItem(storageKeys.report);
    if (!raw) {
        return;
    }

    try {
        const payload = JSON.parse(raw);
        currentReportPayload = payload;
        renderReport(payload);
    } catch (error) {
        localStorage.removeItem(storageKeys.report);
    }
}

function reportToMarkdown(payload) {
    if (!payload?.report) {
        return "";
    }

    const report = payload.report;
    const sections = [
        ["Abstract", report.abstract],
        ["Introduction", report.introduction],
        ["Methodology", report.methodology],
        ["Comparative Analysis", report.comparative_analysis],
        ["Conclusion", report.conclusion],
    ];

    const lines = [`# ${report.title || "Research Report"}`, ""];
    sections.forEach(([title, value]) => {
        if (!value) {
            return;
        }
        lines.push(`## ${title}`);
        lines.push(value);
        lines.push("");
    });

    lines.push("## Key Findings");
    (report.key_findings || []).forEach((item) => lines.push(`- ${item}`));
    lines.push("");
    lines.push("## References");
    (report.references || []).forEach((item) => lines.push(`- ${item}`));

    if (payload.meta) {
        lines.push("");
        lines.push("## Execution Metadata");
        lines.push(`- Provider: ${payload.meta.provider || "n/a"}`);
        lines.push(`- Model: ${payload.meta.model || "n/a"}`);
        lines.push(`- Fallback Used: ${payload.meta.fallback_used ? "yes" : "no"}`);
        lines.push(`- Source Count: ${payload.meta.source_count ?? 0}`);
    }

    return lines.join("\n");
}

copyReportButton.addEventListener("click", async () => {
    if (!currentReportPayload) {
        setFeedback(researchFeedback, "Generate a report before copying.", true);
        return;
    }

    await navigator.clipboard.writeText(reportToMarkdown(currentReportPayload));
    setFeedback(researchFeedback, "Report copied as Markdown.");
});

exportReportButton.addEventListener("click", () => {
    if (!currentReportPayload) {
        setFeedback(researchFeedback, "Generate a report before exporting.", true);
        return;
    }

    const content = reportToMarkdown(currentReportPayload);
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const link = document.createElement("a");
    const filename = `${(currentReportPayload.report.title || "research-report").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
    setFeedback(researchFeedback, "Report exported.");
});

themeToggleButton.addEventListener("click", () => {
    applyTheme(document.body.dataset.theme === "dark" ? "light" : "dark");
});

providerSelect.addEventListener("change", () => updateModelOptions());
modelSelect.addEventListener("change", persistSettings);
maxSourcesSelect.addEventListener("change", persistSettings);
sessionIdInput.addEventListener("change", persistSettings);
refreshProvidersButton.addEventListener("click", async () => {
    await fetchProviders();
    await fetchHealth();
});

researchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFeedback(researchFeedback, "Generating report...");
    researchSubmit.disabled = true;
    persistSettings();
    renderReportLoading();

    try {
        const response = await fetch("/research", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                question: researchQuestion.value.trim(),
                ...currentLLMSettings(),
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || "Research request failed.");
        }

        saveReport(data);
        renderReport(data);
        setFeedback(researchFeedback, "Report generated.");
    } catch (error) {
        researchMeta.classList.remove("is-loading");
        researchResult.classList.remove("is-loading");
        setFeedback(researchFeedback, error.message || "Research request failed.", true);
    } finally {
        researchSubmit.disabled = false;
    }
});

chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = chatMessage.value.trim();
    if (!message) {
        return;
    }

    appendChatBubble("user", message);
    const chatLoader = appendChatLoader();
    setFeedback(chatFeedback, "Waiting for assistant...");
    chatSubmit.disabled = true;
    persistSettings();
    chatMessage.value = "";

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                session_id: sessionIdInput.value.trim() || "browser-session",
                message,
                provider: providerSelect.value,
                model: modelSelect.value,
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || "Chat request failed.");
        }

        chatLoader.remove();
        appendChatBubble("assistant", data.reply);
        renderChatMeta(data.meta);
        setFeedback(chatFeedback, "Reply received.");
    } catch (error) {
        chatLoader.remove();
        appendChatBubble("assistant", "The request failed before a reply could be generated.");
        setFeedback(chatFeedback, error.message || "Chat request failed.", true);
    } finally {
        chatSubmit.disabled = false;
    }
});

clearChatButton.addEventListener("click", async () => {
    const sessionId = sessionIdInput.value.trim() || "browser-session";
    await fetch(`/chat/${encodeURIComponent(sessionId)}`, { method: "DELETE" });
    chatLog.innerHTML = '<div class="chat-bubble assistant">New session started. Ask the next question when ready.</div>';
    renderChatMeta(null);
    setFeedback(chatFeedback, "Chat session cleared.");
});

researchQuestion.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();
        researchForm.requestSubmit();
    }
});

chatMessage.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});

restoreTheme();
restoreSettings();
restoreReport();
Promise.all([fetchProviders(), fetchHealth()]).catch(() => {
    apiStatus.textContent = "Backend unavailable";
    apiStatus.className = "status-pill warning";
    providerSummary.textContent = "Could not load providers";
});