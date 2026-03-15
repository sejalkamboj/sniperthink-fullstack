const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Result = sequelize.define('Result', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  job_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
  },
  word_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  paragraph_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  keywords: {
    type: DataTypes.JSONB,
    defaultValue: [],
  },
}, {
  tableName: 'results',
  timestamps: true,
});

module.exports = Result;
