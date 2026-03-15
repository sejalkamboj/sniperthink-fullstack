const express = require('express');
const router = express.Router();
const upload = require('../services/uploadService');
const fileController = require('../controllers/fileController');
const jobController = require('../controllers/jobController');
const interestController = require('../controllers/interestController');

// ── Interest (Part 1 Frontend) ──────────────────────────────────────────────
router.post('/interest', interestController.submitInterest);

// ── File Upload (Part 2) ────────────────────────────────────────────────────
router.post('/upload', upload.single('file'), fileController.uploadFile);

// ── Job Management ──────────────────────────────────────────────────────────
router.get('/jobs', jobController.getAllJobs);
router.get('/jobs/:jobId/status', jobController.getJobStatus);
router.get('/jobs/:jobId/result', jobController.getJobResult);

// ── Health ──────────────────────────────────────────────────────────────────
router.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

module.exports = router;
