
document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);
    const val = id => $(id)?.value.trim() || "";

    const status = $("saveStatus");

    const experienceSection = $("previewExperience").closest(".resume-section");
const projectsSection = $("previewProjects").closest(".resume-section");

experienceSection.hidden = getEntries("experience").length === 0;
projectsSection.hidden = getEntries("project").length === 0;

    function setStatus(message) {
        if (status) status.textContent = message;
    }

    function addText(parent, tag, content) {
        const element = document.createElement(tag);
        element.textContent = content || "";
        parent.appendChild(element);
        return element;
    }

    // Create one blank or pre-filled experience/project entry.
    function addEntry(type, data = {}) {
        const container = $(
            type === "experience" ? "experienceList" : "projectsList"
        );

        if (!container) {
            console.error("Missing entry container for:", type);
            return;
        }

        const entry = document.createElement("div");
        entry.className = "repeat-entry";
        entry.dataset.type = type;

        const definitions = type === "experience"
            ? [
                ["Job Title", "title"],
                ["Company", "company"],
                ["Duration", "duration"],
                ["Description", "description", "textarea"]
            ]
            : [
                ["Project Name", "name"],
                ["Technologies Used", "technologies"],
                ["Description", "description", "textarea"]
            ];

        definitions.forEach(([caption, key, kind]) => {
            const label = document.createElement("label");
            label.appendChild(document.createTextNode(caption));

            const input = document.createElement(
                kind === "textarea" ? "textarea" : "input"
            );

            if (kind !== "textarea") input.type = "text";

            input.dataset.field = key;
            input.placeholder = "Enter " + caption.toLowerCase();
            input.value = data[key] || "";

            label.appendChild(input);
            entry.appendChild(label);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn-outline remove-entry";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            entry.remove();
            updatePreview();
        });

        entry.appendChild(removeButton);
        container.appendChild(entry);
        updatePreview();
    }

    // Add one entry per click.
    $("addExperienceBtn")?.addEventListener("click", () => {
        addEntry("experience");
    });

    $("addProjectBtn")?.addEventListener("click", () => {
        addEntry("project");
    });

    // Return all current entries.
    function getEntries(type) {
        const container = $(
            type === "experience" ? "experienceList" : "projectsList"
        );

        return [...(container?.querySelectorAll(".repeat-entry") || [])]
            .map(entry => {
                const data = {};

                entry.querySelectorAll("[data-field]").forEach(input => {
                    data[input.dataset.field] = input.value.trim();
                });

                return data;
            });
    }

    // Render an item in the resume preview.
    function renderItem(parent, title, subtitle, dates, description) {
        const item = document.createElement("div");
        item.className = "resume-item";

        if (title) addText(item, "strong", title);
        if (subtitle) addText(item, "p", subtitle);
        if (dates) addText(item, "p", dates);
        if (description) addText(item, "p", description);

        parent.appendChild(item);
    }

    // Update the preview whenever a form field changes.
    function updatePreview() {
        const name = [val("firstName"), val("lastName")]
            .filter(Boolean).join(" ");

        $("previewName").textContent = name || "Your Name";
        $("previewTitle").textContent =
            val("professionalTitle") || "Professional Title";

        $("previewContact").textContent = [
            val("email"),
            val("phone"),
            val("location")
        ].filter(Boolean).join(" | ");

        $("previewLinks").textContent = [
            val("linkedin"),
            val("github")
        ].filter(Boolean).join(" | ");

        $("previewSummary").textContent = val("summary");

        // Education
        const education = $("previewEducation");
        education.replaceChildren();

        if ([val("degree"), val("college"), val("educationYear"), val("cgpa")]
            .some(Boolean)) {
            renderItem(
                education,
                val("degree"),
                val("college"),
                val("educationYear"),
                val("cgpa") ? "CGPA / Percentage: " + val("cgpa") : ""
            );
        }

        // Skills
        $("previewSkills").textContent = val("skills")
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean)
            .join(" · ");

        // Experience: render every non-empty entry.
        const experiencePreview = $("previewExperience");
        experiencePreview.replaceChildren();

        getEntries("experience").forEach(item => {
            if (!Object.values(item).some(Boolean)) return;

            renderItem(
                experiencePreview,
                item.title,
                item.company,
                item.duration,
                item.description
            );
        });

        // Projects: render every non-empty entry.
        const projectsPreview = $("previewProjects");
        projectsPreview.replaceChildren();

        getEntries("project").forEach(item => {
            if (!Object.values(item).some(Boolean)) return;

            renderItem(
                projectsPreview,
                item.name,
                item.technologies
                    ? "Technologies: " + item.technologies
                    : "",
                "",
                item.description
            );
        });

        // Certifications
        const certificationPreview = $("previewCertifications");
        certificationPreview.replaceChildren();

        if (val("certifications")) {
            val("certifications").split("\n").forEach(line => {
                if (line.trim()) addText(certificationPreview, "p", line.trim());
            });
        }
    }

    // Prepare data for the existing resume API.
    function collectResume() {
        return {
            personal: {
                firstName: val("firstName"),
                lastName: val("lastName"),
                title: val("professionalTitle"),
                email: val("email"),
                phone: val("phone"),
                location: val("location"),
                linkedin: val("linkedin"),
                github: val("github")
            },

            summary: val("summary"),

            education: [{
                degree: val("degree"),
                institution: val("college"),
                startYear: val("educationYear"),
                endYear: "",
                grade: val("cgpa")
            }],

            skills: val("skills")
                .split(",")
                .map(skill => skill.trim())
                .filter(Boolean),

            experience: getEntries("experience"),

            projects: getEntries("project"),

            certifications: val("certifications")
                ? [{
                    name: val("certifications"),
                    organization: ""
                }]
                : []
        };
    }

    // Restore data returned from MongoDB.
    function restoreResume(data) {
        if (!data) return;

        const personal = data.personal || {};

        const fields = {
            firstName: personal.firstName,
            lastName: personal.lastName,
            professionalTitle: personal.title,
            email: personal.email,
            phone: personal.phone,
            location: personal.location,
            linkedin: personal.linkedin,
            github: personal.github,
            summary: data.summary,
            degree: data.education?.[0]?.degree,
            college: data.education?.[0]?.institution,
            educationYear: data.education?.[0]?.startYear,
            cgpa: data.education?.[0]?.grade,
            skills: Array.isArray(data.skills)
                ? data.skills.join(", ")
                : "",
            certifications: Array.isArray(data.certifications)
                ? data.certifications
                    .map(item => [item.name, item.organization]
                        .filter(Boolean).join(" — "))
                    .filter(Boolean).join("\n")
                : ""
        };

        Object.entries(fields).forEach(([id, value]) => {
            if ($(id)) $(id).value = value || "";
        });

        $("experienceList").replaceChildren();
        $("projectsList").replaceChildren();

        (data.experience || []).forEach(item => {
            addEntry("experience", {
                title: item.title,
                company: item.company,
                duration: item.duration ||
                    [item.startDate, item.endDate].filter(Boolean).join(" - "),
                description: item.description
            });
        });

        (data.projects || []).forEach(item => {
            addEntry("project", {
                name: item.name,
                technologies: item.technologies,
                description: item.description
            });
        });

        updatePreview();
    }

    // Live preview for regular fields and dynamically added fields.
    document.querySelector(".editor")?.addEventListener("input", updatePreview);

    // Preview button.
    $("previewBtn")?.addEventListener("click", () => {
        updatePreview();
        $("previewArea")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    // Download PDF using the browser print dialog.
    $("downloadPdfBtn")?.addEventListener("click", () => {
        updatePreview();
        window.print();
    });

    // Save resume.
    $("saveResumeBtn")?.addEventListener("click", async () => {
        setStatus("Saving...");

        try {
            const response = await fetch("/api/resume", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(collectResume())
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Could not save resume");
            }

            setStatus("Resume saved successfully.");
        } catch (error) {
            console.error("Save resume error:", error);
            setStatus("Save failed. Check login, API route, and server logs.");
        }
    });

    // Load the saved resume.
    async function loadResume() {
        try {
            const response = await fetch("/api/resume");
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Could not load resume");
            }

            if (result.resume) {
                restoreResume(result.resume);
                setStatus("Saved resume loaded.");
            } else {
                setStatus("Create your resume using the form.");
            }
        } catch (error) {
            console.error("Load resume error:", error);
            setStatus("No saved resume loaded. You can still create a resume.");
        }

        updatePreview();
    }

    // Start with no experience or project entries.
    updatePreview();
    loadResume();
});
const RESUME_KEY = "hireConnectResume";

function saveResumeLocally() {
    localStorage.setItem(
        RESUME_KEY,
        JSON.stringify(collectResume())
    );
}

function loadResumeLocally() {
    const saved = localStorage.getItem(RESUME_KEY);

    if (saved) {
        restoreResume(JSON.parse(saved));
        updatePreview();
    }
}