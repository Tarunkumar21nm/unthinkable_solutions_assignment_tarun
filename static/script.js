/**
 * script.js - Frontend logic for the Healthcare Symptom Checker.
 * Handles form submission, API communication, result rendering, and history management.
 */

document.addEventListener("DOMContentLoaded", () => {

    // ── DOM References ──
    const symptomForm = document.getElementById("symptomForm");
    const symptomInput = document.getElementById("symptomInput");
    const submitBtn = document.getElementById("submitBtn");
    const charCount = document.getElementById("charCount");
    const resultsSection = document.getElementById("resultsSection");
    const errorCard = document.getElementById("errorCard");
    const errorMessage = document.getElementById("errorMessage");
    const inputCard = document.getElementById("inputCard");
    const newCheckBtn = document.getElementById("newCheckBtn");
    const retryBtn = document.getElementById("retryBtn");
    const disclaimerClose = document.getElementById("disclaimerClose");
    const disclaimerBanner = document.getElementById("disclaimerBanner");

    // Navigation
    const navChecker = document.getElementById("navChecker");
    const navHistory = document.getElementById("navHistory");
    const checkerView = document.getElementById("checkerView");
    const historyView = document.getElementById("historyView");

    // History
    const historyList = document.getElementById("historyList");
    const historyEmpty = document.getElementById("historyEmpty");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    // Results
    const emergencyAlert = document.getElementById("emergencyAlert");
    const emergencyMessage = document.getElementById("emergencyMessage");
    const resultDisclaimerText = document.getElementById("resultDisclaimerText");
    const conditionsGrid = document.getElementById("conditionsGrid");
    const conditionCount = document.getElementById("conditionCount");
    const recommendationsCard = document.getElementById("recommendationsCard");
    const seekHelpText = document.getElementById("seekHelpText");
    const adviceText = document.getElementById("adviceText");


    // ── Character Counter ──
    symptomInput.addEventListener("input", () => {
        charCount.textContent = symptomInput.value.length;
    });


    // ── Quick Tags ──
    document.querySelectorAll(".tag-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const symptom = btn.dataset.symptom;
            const currentText = symptomInput.value.trim();

            // Toggle active state
            btn.classList.toggle("active");

            if (btn.classList.contains("active")) {
                // Add symptom
                if (currentText) {
                    symptomInput.value = currentText + ", " + symptom;
                } else {
                    symptomInput.value = symptom;
                }
            } else {
                // Remove symptom (handle both with and without comma)
                let text = symptomInput.value;
                text = text.replace(new RegExp(",\\s*" + symptom, "gi"), "");
                text = text.replace(new RegExp(symptom + "\\s*,?\\s*", "gi"), "");
                symptomInput.value = text.trim().replace(/^,\s*|,\s*$/g, "");
            }

            // Update char count
            charCount.textContent = symptomInput.value.length;
        });
    });


    // ── Disclaimer Close ──
    disclaimerClose.addEventListener("click", () => {
        disclaimerBanner.classList.add("hidden");
    });


    // ── Navigation ──
    function switchView(view) {
        document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

        if (view === "checker") {
            checkerView.classList.add("active");
            navChecker.classList.add("active");
        } else {
            historyView.classList.add("active");
            navHistory.classList.add("active");
            loadHistory();
        }
    }

    navChecker.addEventListener("click", () => switchView("checker"));
    navHistory.addEventListener("click", () => switchView("history"));


    // ── Form Submission ──
    symptomForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const symptoms = symptomInput.value.trim();
        if (!symptoms || symptoms.length < 10) {
            shakeElement(symptomInput);
            return;
        }

        // UI loading state
        submitBtn.classList.add("loading");
        submitBtn.disabled = true;
        resultsSection.classList.add("hidden");
        errorCard.classList.add("hidden");

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ symptoms })
            });

            const data = await response.json();

            if (!response.ok || data.error) {
                showError(data.message || "Failed to analyze symptoms. Please try again.");
                return;
            }

            renderResults(data);

        } catch (err) {
            showError("Network error. Please check your connection and try again.");
        } finally {
            submitBtn.classList.remove("loading");
            submitBtn.disabled = false;
        }
    });


    // ── Render Results ──
    function renderResults(data) {
        // Hide input, show results
        inputCard.style.display = "none";
        resultsSection.classList.remove("hidden");

        // Emergency alert
        if (data.emergency) {
            emergencyAlert.classList.remove("hidden");
            emergencyMessage.textContent = data.emergency_message || "Please seek immediate medical attention.";
        } else {
            emergencyAlert.classList.add("hidden");
        }

        // Disclaimer
        resultDisclaimerText.textContent = data.disclaimer || "This information is for educational purposes only.";

        // Conditions
        const conditions = data.conditions || [];
        conditionCount.textContent = conditions.length + " found";
        conditionsGrid.innerHTML = "";

        conditions.forEach((condition, index) => {
            const card = createConditionCard(condition, index);
            conditionsGrid.appendChild(card);
        });

        // Recommendations
        const recs = data.recommendations || [];
        recommendationsCard.innerHTML = "";
        recs.forEach((rec, i) => {
            const item = document.createElement("div");
            item.className = "recommendation-item";
            item.innerHTML = `
                <span class="recommendation-number">${i + 1}</span>
                <span class="recommendation-text">${escapeHtml(rec)}</span>
            `;
            recommendationsCard.appendChild(item);
        });

        // When to seek help
        seekHelpText.textContent = data.when_to_seek_help || "";

        // General advice
        adviceText.textContent = data.general_advice || "";

        // Smooth scroll to top of results
        resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function createConditionCard(condition, index) {
        const card = document.createElement("div");
        card.className = "condition-card";
        card.style.animationDelay = `${index * 0.1}s`;

        // Determine likelihood class
        const likelihood = (condition.likelihood || "").toLowerCase();
        let likelihoodClass = "likelihood-possible";
        if (likelihood.includes("less")) likelihoodClass = "likelihood-less-likely";
        else if (likelihood.includes("worth") || likelihood.includes("consider")) likelihoodClass = "likelihood-worth-considering";

        // Build common symptoms tags
        const symptomsHTML = (condition.common_symptoms || []).map(s =>
            `<span class="condition-symptom-tag">${escapeHtml(s)}</span>`
        ).join("");

        card.innerHTML = `
            <div class="condition-header">
                <span class="condition-name">${escapeHtml(condition.name || "Unknown Condition")}</span>
                <span class="condition-likelihood ${likelihoodClass}">${escapeHtml(condition.likelihood || "Possible")}</span>
            </div>
            <p class="condition-description">${escapeHtml(condition.description || "")}</p>
            ${condition.why_it_matches ? `
                <div class="condition-match">
                    <div class="condition-match-label">Why it matches</div>
                    <div class="condition-match-text">${escapeHtml(condition.why_it_matches)}</div>
                </div>
            ` : ""}
            ${symptomsHTML ? `<div class="condition-symptoms">${symptomsHTML}</div>` : ""}
        `;

        return card;
    }


    // ── Error Handling ──
    function showError(message) {
        inputCard.style.display = "none";
        errorCard.classList.remove("hidden");
        errorMessage.textContent = message;
    }

    retryBtn.addEventListener("click", resetChecker);
    newCheckBtn.addEventListener("click", resetChecker);

    function resetChecker() {
        inputCard.style.display = "block";
        resultsSection.classList.add("hidden");
        errorCard.classList.add("hidden");
        symptomInput.value = "";
        charCount.textContent = "0";
        document.querySelectorAll(".tag-btn").forEach(b => b.classList.remove("active"));
        inputCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }


    // ── History ──
    async function loadHistory() {
        try {
            const response = await fetch("/api/history");
            const data = await response.json();
            const history = data.history || [];

            historyList.innerHTML = "";

            if (history.length === 0) {
                historyEmpty.classList.remove("hidden");
                clearHistoryBtn.style.display = "none";
                return;
            }

            historyEmpty.classList.add("hidden");
            clearHistoryBtn.style.display = "flex";

            history.forEach((item, index) => {
                const el = createHistoryItem(item, index);
                historyList.appendChild(el);
            });

        } catch (err) {
            historyList.innerHTML = `<p style="color: var(--text-muted); text-align: center;">Failed to load history.</p>`;
        }
    }

    function createHistoryItem(item, index) {
        const el = document.createElement("div");
        el.className = "history-item";
        el.style.animationDelay = `${index * 0.05}s`;

        const conditions = item.conditions || [];
        const conditionTags = conditions.map(c =>
            `<span class="history-condition-tag">${escapeHtml(c)}</span>`
        ).join("");

        const timestamp = formatTimestamp(item.timestamp);

        el.innerHTML = `
            <div class="history-item-header">
                <span class="history-timestamp">${timestamp}</span>
                <button class="history-delete-btn" data-id="${item.id}" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </div>
            <p class="history-symptoms">${escapeHtml(item.symptoms)}</p>
            ${conditionTags ? `<div class="history-conditions">${conditionTags}</div>` : ""}
        `;

        // Delete button
        el.querySelector(".history-delete-btn").addEventListener("click", async (e) => {
            e.stopPropagation();
            const id = e.currentTarget.dataset.id;
            try {
                await fetch(`/api/history/${id}`, { method: "DELETE" });
                el.style.opacity = "0";
                el.style.transform = "translateX(20px)";
                el.style.transition = "all 0.3s ease";
                setTimeout(() => {
                    el.remove();
                    if (historyList.children.length === 0) {
                        historyEmpty.classList.remove("hidden");
                        clearHistoryBtn.style.display = "none";
                    }
                }, 300);
            } catch (err) {
                // Silently fail
            }
        });

        return el;
    }

    clearHistoryBtn.addEventListener("click", async () => {
        if (!confirm("Are you sure you want to clear all history?")) return;
        try {
            await fetch("/api/history/clear", { method: "DELETE" });
            historyList.innerHTML = "";
            historyEmpty.classList.remove("hidden");
            clearHistoryBtn.style.display = "none";
        } catch (err) {
            // Silently fail
        }
    });


    // ── Utilities ──
    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }

    function formatTimestamp(ts) {
        try {
            const date = new Date(ts);
            return date.toLocaleDateString("en-US", {
                month: "short", day: "numeric", year: "numeric",
                hour: "2-digit", minute: "2-digit"
            });
        } catch {
            return ts;
        }
    }

    function shakeElement(el) {
        el.style.animation = "none";
        el.offsetHeight; // Trigger reflow
        el.style.animation = "shake 0.4s ease";
        setTimeout(() => el.style.animation = "", 400);
    }

    // Add shake keyframes dynamically
    const style = document.createElement("style");
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-8px); }
            50% { transform: translateX(8px); }
            75% { transform: translateX(-4px); }
        }
    `;
    document.head.appendChild(style);
});
