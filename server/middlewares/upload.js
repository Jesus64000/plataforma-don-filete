// server/middlewares/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists locally
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// 1. Local disk storage configuration (fallback)
const diskStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// 2. Memory storage configuration (for Vercel Blob)
const memoryStorage = multer.memoryStorage();

// Multer instances
const uploadLocal = multer({ storage: diskStorage });
const uploadMemory = multer({ storage: memoryStorage });

// Helper to upload a single buffer to Vercel Blob
async function uploadToVercelBlob(file, prefix = '') {
    const { put } = require('@vercel/blob');
    const filename = (prefix ? prefix + '_' : '') + Date.now() + path.extname(file.originalname);
    const blob = await put(filename, file.buffer, {
        access: 'public',
        token: process.env.BLOB_READ_WRITE_TOKEN
    });
    return blob.url; // Returns the full secure URL of the file
}

// Middleware factory for single uploads
exports.single = (fieldName, prefix = '') => {
    return async (req, res, next) => {
        const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
        const upload = useBlob ? uploadMemory.single(fieldName) : uploadLocal.single(fieldName);

        upload(req, res, async (err) => {
            if (err) return next(err);

            if (useBlob && req.file) {
                try {
                    const url = await uploadToVercelBlob(req.file, prefix);
                    // Override req.file.filename with the Vercel Blob URL so controllers can save it directly
                    req.file.filename = url;
                } catch (error) {
                    console.error("Error uploading to Vercel Blob:", error);
                    return res.status(500).json({ error: "Error subiendo archivo al almacenamiento en la nube." });
                }
            }
            next();
        });
    };
};

// Middleware factory for multiple fields (used in config)
exports.fields = (fieldsArray, prefix = '') => {
    return async (req, res, next) => {
        const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
        const upload = useBlob ? uploadMemory.fields(fieldsArray) : uploadLocal.fields(fieldsArray);

        upload(req, res, async (err) => {
            if (err) return next(err);

            if (useBlob && req.files) {
                try {
                    // Upload all files in req.files
                    const uploadPromises = [];
                    for (const key of Object.keys(req.files)) {
                        const files = req.files[key];
                        if (files && files[0]) {
                            const file = files[0];
                            const promise = uploadToVercelBlob(file, prefix).then(url => {
                                file.filename = url; // Override filename with Vercel Blob URL
                            });
                            uploadPromises.push(promise);
                        }
                    }
                    await Promise.all(uploadPromises);
                } catch (error) {
                    console.error("Error uploading multiple files to Vercel Blob:", error);
                    return res.status(500).json({ error: "Error subiendo archivos al almacenamiento en la nube." });
                }
            }
            next();
        });
    };
};
