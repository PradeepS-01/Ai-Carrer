const mongoose = require('mongoose');

const projectSubmissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projectTitle: {
    type: String,
    required: true
  },
  skillDomain: {
    type: String,
    default: 'General'
  },
  techStack: {
    type: [String],
    required: true
  },
  features: {
    type: [String],
    required: true
  },
  difficulty: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  skill: {
    type: String,
    required: true
  },
  subSkill: {
    type: String,
    required: true
  },
  submissionType: {
    type: String,
    enum: ['code', 'url', 'file'],
    required: true
  },
  content: {
    type: String,
    required: true
  },

  // Scoring Fields - Updated
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  // Keep technical breakdown for dashboard consistency
  detailedScore: {
    skillRelevance: Number,
    techStack: Number,
    features: Number,
    complexity: Number,
    realWorldValue: Number
  },

  // New AI/Human Fields
  aiProbability: Number,
  humanProbability: Number,
  aiIndicators: [String],
  humanIndicators: [String],
  overallFeedback: String,
  improvementSuggestions: [String],

  passed: {
    type: Boolean,
    required: true
  },

  submittedAt: {
    type: Date,
    default: Date.now
  }
});

projectSubmissionSchema.index({ userId: 1, skill: 1, subSkill: 1 });

module.exports = mongoose.model('ProjectSubmission', projectSubmissionSchema);
