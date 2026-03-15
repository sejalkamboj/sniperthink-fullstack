const { Job, Result, File } = require('../models');

exports.getJobStatus = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findByPk(jobId, {
      include: [{ model: File, as: 'file', attributes: ['original_name', 'file_type', 'file_size'] }],
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    return res.json({
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      attempts: job.attempts,
      fileName: job.file?.original_name,
      createdAt: job.created_at,
      updatedAt: job.updated_at,
      ...(job.error_message && { error: job.error_message }),
    });
  } catch (err) {
    console.error('Status error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getJobResult = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.status !== 'completed') {
      return res.status(400).json({
        error: 'Results not ready',
        status: job.status,
        progress: job.progress,
      });
    }

    const result = await Result.findOne({ where: { job_id: jobId } });
    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }

    return res.json({
      jobId,
      wordCount: result.word_count,
      paragraphCount: result.paragraph_count,
      topKeywords: result.keywords,
      processedAt: result.createdAt,
    });
  } catch (err) {
    console.error('Result error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      include: [{ model: File, as: 'file', attributes: ['original_name', 'file_type'] }],
      order: [['created_at', 'DESC']],
      limit: 50,
    });

    return res.json(jobs.map((j) => ({
      jobId: j.id,
      status: j.status,
      progress: j.progress,
      fileName: j.file?.original_name,
      createdAt: j.created_at,
    })));
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};
