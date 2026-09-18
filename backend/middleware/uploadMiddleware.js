import multer from 'multer';
import path from 'path';

// Use MemoryStorage to process PDF buffer in RAM without storing unparsed files on disk
const storage = multer.memoryStorage();

// Validate file type
const fileFilter = (req, file, cb) => {
  const fileExt = path.extname(file.originalname).toLowerCase();
  const mimeType = file.mimetype;

  if (fileExt === '.pdf' && (mimeType === 'application/pdf' || mimeType === 'application/x-pdf')) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files (.pdf) are allowed. Please upload a valid PDF document.'), false);
  }
};

// 5MB maximum file size limit
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
  fileFilter,
});

/**
 * Middleware wrapper to catch Multer-specific errors cleanly and respond with 400 Bad Request
 */
export const handleResumeUpload = (req, res, next) => {
  const uploadSingle = upload.single('resume');

  uploadSingle(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds the 5MB limit. Please upload a smaller PDF resume.',
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Invalid file format. Please upload a valid PDF resume.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please select a PDF resume file to analyze.',
      });
    }

    // Verify PDF magic bytes (%PDF)
    const bufferHeader = req.file.buffer.slice(0, 5).toString('utf8');
    if (!bufferHeader.startsWith('%PDF')) {
      return res.status(400).json({
        success: false,
        message: 'Corrupted or invalid PDF file header. Please ensure the file is a valid PDF.',
      });
    }

    next();
  });
};

export default handleResumeUpload;
