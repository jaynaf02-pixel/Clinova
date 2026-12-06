// Clinova chat UI. The browser calls our Express API; the Gemini key stays on the server.
(() => {
    const chatMessages = document.getElementById("chatMessages");
    const userMessage = document.getElementById("userMessage");
    const sendButton = document.getElementById("sendButton");
    const aiConsent = document.getElementById("aiConsent");
    const suggestions = document.querySelectorAll(".suggestion");

    if (!chatMessages || !userMessage || !sendButton || !aiConsent) {
        console.error("Clinova assistant: required chat elements are missing.");
        return;
    }

    const conversation = [];

    function addMessage(text, sender) {
        const message = document.createElement("div");
        message.className = `message ${sender}-message`;

        const content = document.createElement("div");
        content.className = "message-content";

        const heading = document.createElement("strong");
        heading.textContent = sender === "user" ? "You" : "Clinova Assistant";

        const paragraph = document.createElement("p");
        paragraph.textContent = text;

        content.append(heading, paragraph);
        message.append(content);
        chatMessages.append(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return message;
    }

    async function sendMessage() {
        const question = userMessage.value.trim();
        if (!question || sendButton.disabled) return;

        if (!aiConsent.checked) {
            addMessage("Please read and tick the consent statement before sending text to the AI service.", "assistant");
            return;
        }
        if (question.length > 1500) {
            addMessage("Please keep each question under 1,500 characters.", "assistant");
            return;
        }

        addMessage(question, "user");
        conversation.push({ role: "user", content: question });
        userMessage.value = "";
        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        const pending = addMessage("Connecting to the AI service...", "assistant");

        try {
            const response = await fetch("/api/assistant/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: conversation.slice(-10),
                    consent: true,
                }),
            });

            const result = await response.json().catch(() => ({}));
            pending.remove();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "The server could not answer. Please try again.");
            }

            addMessage(result.reply, "assistant");
            conversation.push({ role: "assistant", content: result.reply });
            // Keep only recent turns to limit request size and avoid unbounded chat history.
            if (conversation.length > 10) conversation.splice(0, conversation.length - 10);
        } catch (error) {
            pending.remove();
            addMessage(error.message || "Could not connect to Clinova's backend.", "assistant");
        } finally {
            sendButton.disabled = false;
            sendButton.textContent = "Send";
            userMessage.focus();
        }
    }

    sendButton.addEventListener("click", sendMessage);
    userMessage.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            sendMessage();
        }
    });

    suggestions.forEach((button) => {
        button.addEventListener("click", () => {
            userMessage.value = button.textContent.trim();
            sendMessage();
        });
    });
})();
