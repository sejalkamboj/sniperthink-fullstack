const { fileProcessingQueue } = require('../config/queue');
const { Job, Result, File } = require('../models');
const fs = require('fs').promises;
const path = require('path');

// Try to load pdf-parse, fallback gracefully
let pdfParse;
try {
  pdfParse = require('pdf-parse');
} catch (e) {
  console.warn('pdf-parse not available, PDF processing will be limited');
}

// ─── Text Analysis Helpers ────────────────────────────────────────────────────

const countWords = (text) => {
  return text.trim().split(/\s+/).filter(Boolean).length;
};

const countParagraphs = (text) => {
  return text.split(/\n{2,}/).filter((p) => p.trim().length > 0).length;
};

const extractKeywords = (text, topN = 10) => {
  const STOPWORDS = new Set([
    'the','a','an','and','or','but','in','on','at','to','for','of','with',
    'by','from','up','about','into','through','during','is','are','was',
    'were','be','been','being','have','has','had','do','does','did','will',
    'would','could','should','may','might','shall','can','this','that',
    'these','those','it','its','as','if','then','than','so','yet','both',
    'each','more','most','other','some','such','no','not','only','same',
    'also','just','because','while','i','you','he','she','we','they','my',
    'your','his','her','our','their','what','which','who','how','when','where',
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w));

  const freq = {};
  for (const word of words) {
    freq[word] = (freq[word] || 0) + 1;
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word]) => word);
};

const extractTextFromFile = async (filePath, fileType) => {
  if (fileType === 'txt') {
    return await fs.readFile(filePath, 'utf-8');
  }

  if (fileType === 'pdf') {
    if (!pdfParse) throw new Error('PDF parsing library not available');
    const buffer = await fs.readFile(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  }

  throw new Error(`Unsupported file type: ${fileType}`);
};

// ─── Worker ───────────────────────────────────────────────────────────────────

const updateProgress = async (jobRecord, progress) => {
  await jobRecord.update({ progress, updated_at: new Date() });
};

fileProcessingQueue.process(3, async (bullJob) => {
  const { jobId } = bullJob.data;
  console.log(`🔄 Processing job: ${jobId}`);

  const jobRecord = await Job.findByPk(jobId, {
    include: [{ model: File, as: 'file' }],
  });

  if (!jobRecord) throw new Error(`Job ${jobId} not found`);

  await jobRecord.update({
    status: 'processing',
    attempts: jobRecord.attempts + 1,
    updated_at: new Date(),
  });
  await updateProgress(jobRecord, 10);

  // Step 1: Read file
  const fileRecord = jobRecord.file;
  const text = await extractTextFromFile(fileRecord.file_path, fileRecord.file_type);
  await updateProgress(jobRecord, 40);

  // Step 2: Analyze
  const wordCount = countWords(text);
  await updateProgress(jobRecord, 60);

  const paragraphCount = countParagraphs(text);
  await updateProgress(jobRecord, 80);

  const topKeywords = extractKeywords(text);
  await updateProgress(jobRecord, 90);

  // Step 3: Store result
  await Result.create({
    job_id: jobId,
    word_count: wordCount,
    paragraph_count: paragraphCount,
    keywords: topKeywords,
  });

  await jobRecord.update({
    status: 'completed',
    progress: 100,
    updated_at: new Date(),
  });

  console.log(`✅ Job ${jobId} completed — words: ${wordCount}, paragraphs: ${paragraphCount}`);
  return { wordCount, paragraphCount, topKeywords };
});

// Handle failed jobs
fileProcessingQueue.on('failed', async (bullJob, err) => {
  const { jobId } = bullJob.data;
  console.error(`❌ Job ${jobId} failed: ${err.message}`);

  const jobRecord = await Job.findByPk(jobId);
  if (jobRecord) {
    const isFinalAttempt = bullJob.attemptsMade >= bullJob.opts.attempts;
    await jobRecord.update({
      status: isFinalAttempt ? 'failed' : 'pending',
      error_message: err.message,
      updated_at: new Date(),
    });
  }
});

fileProcessingQueue.on('completed', (bullJob) => {
  console.log(`🎉 Bull job ${bullJob.id} completed`);
});

console.log('👷 File processing worker started. Waiting for jobs...');
// Keep Render web service alive
const http = require('http');
http.createServer((req, res) => res.end('Worker running')).listen(process.env.PORT || 3001);