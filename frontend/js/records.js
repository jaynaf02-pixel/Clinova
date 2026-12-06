// Clinova Medical Records page: sends a selected demo file to the Express API.
(() => {
    const recordFile = document.getElementById("recordFile");
    const uploadButton = document.getElementById("uploadButton");
    const uploadMessage = document.getElementById("uploadMessage");
    const recordList = document.getElementById("recordList");
    const searchRecords = document.getElementById("searchRecords");

    if (!recordFile || !uploadButton || !uploadMessage || !recordList || !searchRecords) {
        console.error("Clinova records page: required upload/search elements are missing.");
        return;
    }

    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    const ALLOWED_EXTENSIONS = new Set(["pdf", "jpg", "jpeg", "png"]);

    function showMessage(message, state = "info") {
        uploadMessage.textContent = message;
        uploadMessage.dataset.state = state;
    }

    function getExtension(fileName) {
        const dotIndex = fileName.lastIndexOf(".");
        return dotIndex >= 0 ? fileName.slice(dotIndex + 1).toLowerCase() : "";
    }

    function createRecordElement(record) {
        const element = document.createElement("article");
        element.className = "record-item";

        const details = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = record.name;

        const category = document.createElement("p");
        category.textContent = "Category: Uploaded record";

        const note = document.createElement("small");
        note.textContent = "Received and validated by backend; not saved permanently";

        const tag = document.createElement("span");
        tag.className = "record-tag";
        tag.textContent = getExtension(record.name).toUpperCase();

        details.append(title, category, note);
        element.append(details, tag);
        return element;
    }

    function applyRecordSearch() {
        const query = searchRecords.value.trim().toLowerCase();
        recordList.querySelectorAll(".record-item").forEach((record) => {
            record.style.display = record.textContent.toLowerCase().includes(query) ? "flex" : "none";
        });
    }

    uploadButton.addEventListener("click", async () => {
        const file = recordFile.files?.[0];
        if (!file) {
            showMessage("Please choose a file before clicking Upload Record.", "error");
            recordFile.focus();
            return;
        }

        const extension = getExtension(file.name);
        if (!ALLOWED_EXTENSIONS.has(extension)) {
            showMessage("Unsupported file. Choose a PDF, JPG or PNG file.", "error");
            return;
        }
        if (file.size === 0) {
            showMessage("The selected file is empty.", "error");
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            showMessage("The file is larger than 5 MB. Choose a smaller file.", "error");
            return;
        }

        const formData = new FormData();
        formData.append("record", file);
        uploadButton.disabled = true;
        uploadButton.textContent = "Uploading...";
        showMessage("Sending file to Clinova backend...", "info");

        try {
            const response = await fetch("/api/records/upload", {
                method: "POST",
                body: formData,
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.success) {
                throw new Error(result.message || "The backend could not receive the file.");
            }

            recordList.prepend(createRecordElement(result.record));
            showMessage(result.message, "success");
            recordFile.value = "";
            applyRecordSearch();
        } catch (error) {
            showMessage(error.message || "Could not connect to Clinova backend.", "error");
        } finally {
            uploadButton.disabled = false;
            uploadButton.textContent = "Upload Record";
        }
    });

    searchRecords.addEventListener("input", applyRecordSearch);
})();
