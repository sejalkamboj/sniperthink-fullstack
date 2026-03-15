const { User } = require('../models');

// In-memory store for interests (use DB table in production)
const interests = [];

exports.submitInterest = async (req, res) => {
  try {
    const { name, email, selectedStep } = req.body;

    if (!name || !email || !selectedStep) {
      return res.status(400).json({ error: 'Name, email, and selectedStep are required' });
    }

    // Upsert user
    const [user] = await User.findOrCreate({
      where: { email },
      defaults: { name },
    });

    // Store interest
    interests.push({
      userId: user.id,
      name,
      email,
      selectedStep,
      submittedAt: new Date(),
    });

    console.log(`📩 Interest received: ${name} (${email}) → Step: ${selectedStep}`);

    return res.status(200).json({
      success: true,
      message: `Thanks ${name}! We'll be in touch about "${selectedStep}".`,
    });
  } catch (err) {
    console.error('Interest error:', err);
    return res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};
