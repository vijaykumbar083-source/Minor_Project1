
document.addEventListener("DOMContentLoaded", () => {
    const avatarInput = document.getElementById("avatarInput");
    const profilePreview = document.getElementById("profilePreview");
    const changePhotoBtn = document.getElementById("changePhotoBtn");

    if (!avatarInput || !profilePreview) return;

    // Open the file picker
    if (changePhotoBtn) {
        changePhotoBtn.addEventListener("click", () => {
            avatarInput.click();
        });
    }

    // Preview the selected photo
    avatarInput.addEventListener("change", () => {
        const file = avatarInput.files[0];

        if (!file) return;

        // Allow only image files
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG, or WEBP image.");
            avatarInput.value = "";
            return;
        }

        // Maximum size: 5 MB
        if (file.size > 5 * 1024 * 1024) {
            alert("Photo size must be less than 5 MB.");
            avatarInput.value = "";
            return;
        }

        // Display selected photo before saving
        const imageURL = URL.createObjectURL(file);
        profilePreview.src = imageURL;
        profilePreview.onload = () => URL.revokeObjectURL(imageURL);
    });
});


