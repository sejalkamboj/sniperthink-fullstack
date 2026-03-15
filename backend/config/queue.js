const Bull = require('bull');
require('dotenv').config();

let redisConfig;

if (process.env.REDIS_URL) {
  // If a full Redis URL is provided (e.g. from Upstash)
  redisConfig = process.env.REDIS_URL;
} else {
  redisConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    ...(process.env.REDIS_PASSWORD && { password: process.env.REDIS_PASSWORD }),
    ...(process.env.REDIS_TLS === 'true' && { tls: { rejectUnauthorized: false } }),
  };
}

const fileProcessingQueue = new Bull('file-processing', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: false,
    removeOnFail: false,
  },
});

module.exports = { fileProcessingQueue, redisConfig };
