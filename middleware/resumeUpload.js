const multer = require("multer");
const path = require("path");

const resumeUpload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        if (extension === ".pdf" && file.mimetype === "application/pdf") {
            return cb(null, true);
        }

        cb(new Error("Only PDF files are allowed."));
    }
});

module.exports = resumeUpload;