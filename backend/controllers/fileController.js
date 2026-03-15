const path = require('path');
const { User, File, Job } = require('../models');
const { fileProcessingQueue } = require('../config/queue');

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Upsert user
    let [user] = await User.findOrCreate({
      where: { email },
      defaults: { name },
    });

    // Create file record
    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const fileRecord = await File.create({
      user_id: user.id,
      original_name: req.file.originalname,
      file_path: req.file.path,
      file_type: ext,
      file_size: req.file.size,
      uploaded_at: new Date(),
    });

    // Create job record
    const jobRecord = await Job.create({
      file_id: fileRecord.id,
      status: 'pending',
      progress: 0,
      created_at: new Date(),
      updated_at: new Date(),
    });

    // Push to Bull queue
    await fileProcessingQueue.add(
      { jobId: jobRecord.id },
      { jobId: jobRecord.id }
    );

    return res.status(201).json({
      message: 'File uploaded successfully. Processing started.',
      jobId: jobRecord.id,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};
