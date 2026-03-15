const sequelize = require('../config/database');
const User = require('./User');
const File = require('./File');
const Job = require('./Job');
const Result = require('./Result');

// Associations
User.hasMany(File, { foreignKey: 'user_id', as: 'files' });
File.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

File.hasMany(Job, { foreignKey: 'file_id', as: 'jobs' });
Job.belongsTo(File, { foreignKey: 'file_id', as: 'file' });

Job.hasOne(Result, { foreignKey: 'job_id', as: 'result' });
Result.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });

const syncDatabase = async () => {
  await sequelize.sync({ alter: true });
  console.log('✅ Database synced');
};

module.exports = { sequelize, User, File, Job, Result, syncDatabase };
