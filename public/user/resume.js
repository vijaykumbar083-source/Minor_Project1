
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("resumeUploadForm");
    const fileInput = document.getElementById("resumeUpload");
    const fileName = document.getElementById("selectedFileName");
    const message = document.getElementById("uploadMessage");
    const uploadButton = document.getElementById("uploadResumeButton");
    const dropArea = document.getElementById("dragDropArea");
    const list = document.getElementById("savedResumeList");

    const MAX_SIZE = 5 * 1024 * 1024;

    function showMessage(text, success = false) {
        message.textContent = text;
        message.style.color = success ? "green" : "crimson";
    }

    function validateFile(file) {
        if (!file) return "Please select a PDF resume.";
        if (!file.name.toLowerCase().endsWith(".pdf")) {
            return "Only PDF files are allowed.";
        }
        if (file.type && file.type !== "application/pdf") {
            return "Please select a valid PDF file.";
        }
        if (!file.size || file.size > MAX_SIZE) {
            return "The file must be non-empty and no larger than 5 MB.";
        }
        return "";
    }

    function selectFile(file) {
        if (!file) {
            fileName.textContent = "No file selected";
            return;
        }

        const error = validateFile(file);

        if (error) {
            fileInput.value = "";
            fileName.textContent = error;
            showMessage(error);
            return;
        }

        fileName.textContent =
            `Selected: ${file.name} (${(file.size / 1048576).toFixed(2)} MB)`;

        showMessage("");
    }

    async function loadResumes() {
        list.replaceChildren();

        const loading = document.createElement("p");
        loading.className = "empty-state";
        loading.textContent = "Loading resumes...";
        list.appendChild(loading);

        try {
            const response = await fetch("/api/resumes");

            const resumes = await response.json().catch(() => []);

            if (!response.ok) {
                throw new Error(
                    resumes.message || "Unable to load resumes."
                );
            }

            list.replaceChildren();

            if (!resumes.length) {
                const empty = document.createElement("p");
                empty.className = "empty-state";
                empty.textContent = "No uploaded resumes yet.";
                list.appendChild(empty);
                return;
            }

            resumes.forEach((resume) => {
                const item = document.createElement("div");
                item.className = "resume-item";

                const name = document.createElement("div");
                name.className = "resume-name";
                name.textContent = resume.fileName || "Untitled resume";

                const meta = document.createElement("p");
                meta.className = "resume-meta";

                const size = Number(resume.fileSize || 0);
                const date = resume.createdAt
                    ? new Date(resume.createdAt).toLocaleDateString("en-IN")
                    : "Date unavailable";

                meta.textContent =
                    `${(size / 1048576).toFixed(2)} MB · ${date}`;

                const actions = document.createElement("div");
                actions.className = "resume-actions";

                const download = document.createElement("a");
                download.className = "btn-secondary";
                download.href =
                    `/api/resumes/${encodeURIComponent(resume._id)}/download`;
                download.innerHTML =
                    '<i class="fa-solid fa-download"></i> Download';

                const remove = document.createElement("button");
                remove.type = "button";
                remove.className = "btn-secondary";
                remove.innerHTML =
                    '<i class="fa-solid fa-trash"></i> Delete';

                remove.addEventListener("click", async () => {
                    if (!confirm(`Delete "${resume.fileName}"?`)) return;

                    remove.disabled = true;

                    try {
                        const response = await fetch(
                            `/api/resumes/${encodeURIComponent(resume._id)}`,
                            { method: "DELETE" }
                        );

                        const result = await response.json().catch(() => ({}));

                        if (!response.ok) {
                            throw new Error(
                                result.message || "Unable to delete resume."
                            );
                        }

                        showMessage("Resume deleted successfully.", true);
                        await loadResumes();
                    } catch (error) {
                        showMessage(error.message);
                        remove.disabled = false;
                    }
                });

                actions.append(download, remove);
                item.append(name, meta, actions);
                list.appendChild(item);
            });
        } catch (error) {
            list.replaceChildren();

            const errorElement = document.createElement("p");
            errorElement.className = "empty-state";
            errorElement.textContent = error.message;
            list.appendChild(errorElement);
        }
    }

    fileInput.addEventListener("change", () => {
        selectFile(fileInput.files[0]);
    });

    dropArea.addEventListener("dragover", (event) => {
        event.preventDefault();
        dropArea.classList.add("drag-over");
    });

    dropArea.addEventListener("dragleave", () => {
        dropArea.classList.remove("drag-over");
    });

    dropArea.addEventListener("drop", (event) => {
        event.preventDefault();
        dropArea.classList.remove("drag-over");

        const file = event.dataTransfer.files[0];
        if (!file) return;

        const error = validateFile(file);

        if (error) {
            showMessage(error);
            return;
        }

        try {
            fileInput.files = event.dataTransfer.files;
            selectFile(fileInput.files[0]);
        } catch {
            showMessage("Please use Browse Files to select your resume.");
        }
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const file = fileInput.files[0];
        const error = validateFile(file);

        if (error) {
            showMessage(error);
            return;
        }

        const data = new FormData();
        data.append("resume", file);

        uploadButton.disabled = true;
        uploadButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';

        showMessage("Uploading resume...", true);

        try {
            const response = await fetch("/api/resumes", {
                method: "POST",
                body: data
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message || "Resume upload failed.");
            }

            form.reset();
            fileName.textContent = "No file selected";

            showMessage(
                result.message || "Resume uploaded successfully.",
                true
            );

            await loadResumes();

            // Refresh server-rendered latest resume and ATS placeholder.
            window.location.reload();
        } catch (error) {
            showMessage(error.message);
        } finally {
            uploadButton.disabled = false;
            uploadButton.innerHTML =
                '<i class="fa-solid fa-upload"></i> Upload Resume';
        }
    });

    loadResumes();
});
