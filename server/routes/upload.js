import express from 'express';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Upload Bajaj BOM
router.post('/bajaj', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Simulate processing
  const processedRows = Math.floor(Math.random() * 50) + 10;

  res.json({
    message: 'Bajaj BOM file processed successfully',
    processedRows,
    fileName: req.file.originalname,
  });
});

// Upload Atomberg production
router.post('/atomberg', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Simulate processing with some failures
  const processedRows = Math.floor(Math.random() * 100) + 20;
  const failureCount = Math.floor(Math.random() * 5);
  
  const failures = [];
  for (let i = 0; i < failureCount; i++) {
    failures.push({
      row: Math.floor(Math.random() * processedRows) + 1,
      reason: ['Invalid PCB ID', 'Missing quantity', 'Invalid date format'][Math.floor(Math.random() * 3)],
      data: { pcbId: `PCB-ERR-${i}`, quantity: null },
    });
  }

  res.json({
    message: 'Atomberg production file processed',
    processedRows,
    failures,
    fileName: req.file.originalname,
  });
});

export default router;
