const mongoose = require('mongoose');

const microSkillProgressSchema = new mongoose.Schema({
  microSkillId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
});

const subSkillProgressSchema = new mongoose.Schema({
  subSkillId: {
    type: String,
    required: true
  },
  subSkillName: {
    type: String,
    required: false
  },
  microSkillsProgress: [microSkillProgressSchema],
  totalMicroSkills: {
    type: Number,
    default: 0
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  isUnlocked: {
    type: Boolean,
    default: false
  },
  projectSubmitted: {
    type: Boolean,
    default: false
  },
  projectScore: {
    type: Number,
    default: null
  },
  projectPassed: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date,
    default: null
  }
});

const skillProgressSchema = new mongoose.Schema({
  skill: {
    type: String,
    required: true
  },
  domain: {
    type: String,
    default: ''
  },
  completedTopics: [String],
  subSkillsProgress: [subSkillProgressSchema],
  totalSubSkills: {
    type: Number,
    default: 0
  },
  completedSubSkills: {
    type: Number,
    default: 0
  },
  completionPercentage: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  // Profile Fields
  headline: { type: String, default: '' },
  bio: { type: String, default: '' },
  location: { type: String, default: '' },
  socialLinks: {
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    website: { type: String, default: '' }
  },
  experience: [{
    company: String,
    role: String,
    duration: String,
    description: String
  }],
  education: [{
    institution: String,
    degree: String,
    year: String
  }],
  skillProgress: [skillProgressSchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
userSchema.pre('save', function () {
  this.updatedAt = Date.now();
});

// Methods to update progress
userSchema.methods.updateMicroSkillProgress = function (skill, subSkillId, microSkillId, microSkillTitle, totalSubSkillsInRoadmap) {
  let skillProgress = this.skillProgress.find(sp => sp.skill.toLowerCase() === skill.toLowerCase());

  if (!skillProgress) {
    skillProgress = { skill, subSkillsProgress: [] };
    this.skillProgress.push(skillProgress);
  }

  // Update total subskills if provided
  if (totalSubSkillsInRoadmap) {
    skillProgress.totalSubSkills = totalSubSkillsInRoadmap;
  }

  let subSkillProgress = skillProgress.subSkillsProgress.find(ssp => ssp.subSkillId === subSkillId);

  if (!subSkillProgress) {
    subSkillProgress = { subSkillId, subSkillName: microSkillTitle, microSkillsProgress: [], isUnlocked: true };
    skillProgress.subSkillsProgress.push(subSkillProgress);
  }

  // Check if micro-skill already completed
  const alreadyCompleted = subSkillProgress.microSkillsProgress.some(
    msp => msp.microSkillId === microSkillId
  );

  if (!alreadyCompleted) {
    subSkillProgress.microSkillsProgress.push({
      microSkillId,
      title: microSkillTitle,
      completedAt: new Date()
    });
  }

  // LOGIC: If the microSkillId is from a Quiz, mark this entire sub-skill as COMPLETED
  if (microSkillId.includes('quiz')) {
    subSkillProgress.isCompleted = true;

    // Attempt to unlock the NEXT sub-skill in the sequence
    // Since this is a list, we might look at the index or ID pattern
    const currentIndex = skillProgress.subSkillsProgress.findIndex(ssp => ssp.subSkillId === subSkillId);
    if (currentIndex !== -1 && currentIndex < skillProgress.subSkillsProgress.length - 1) {
      skillProgress.subSkillsProgress[currentIndex + 1].isUnlocked = true;
    }
  }

  // Also mark completed if they reached a threshold of micro-skills (e.g., 3)
  if (subSkillProgress.microSkillsProgress.length >= 3) {
    subSkillProgress.isCompleted = true;
    const currentIndex = skillProgress.subSkillsProgress.findIndex(ssp => ssp.subSkillId === subSkillId);
    if (currentIndex !== -1 && currentIndex < skillProgress.subSkillsProgress.length - 1) {
      skillProgress.subSkillsProgress[currentIndex + 1].isUnlocked = true;
    }
  }

  // Recalculate Completion Percentage
  // Strategy: Count completed sub-skills (where micro-skills > 0, basically started/progressed) 
  // For a more accurate roadmap %, we need to know how many MICRO skills total, which we might not know globally.
  // We'll use Sub-Skill granularity for the overall % for now.
  // Or, if we want to be fancy, we map completion.

  // Let's assume a Sub-Skill is "Completed" if it has > 0 micro-skills? No.
  // Let's rely on the frontend logic? No, backend should own this.

  // Simple Metric: (Participating Subskills / Total Subskills) * 100? No, that jumps too fast.
  // Better: Metric = (Sum of all completed micro-skills across all sub-skills) / (Estimated Total Micro-Skills)
  // Estimated Total = TotalSubSkills * 5 (Avg micro-skills per sub-skill)

  const totalSubSkills = skillProgress.totalSubSkills || 5; // Default if not set
  const estimatedTotalMicroSkills = totalSubSkills * 5;

  const totalCompletedMicroSkills = skillProgress.subSkillsProgress.reduce(
    (acc, ssp) => acc + ssp.microSkillsProgress.length, 0
  );

  skillProgress.completionPercentage = Math.min(100, Math.round((totalCompletedMicroSkills / estimatedTotalMicroSkills) * 100));

  skillProgress.lastUpdated = new Date();
  return this.save();
};

userSchema.methods.updateProjectProgress = async function (skill, subSkillId, score, passed) {
  let skillProgress = this.skillProgress.find(sp => sp.skill.toLowerCase() === skill.toLowerCase());

  if (!skillProgress) {
    skillProgress = { skill, subSkillsProgress: [] };
    this.skillProgress.push(skillProgress);
  }

  // Find by slightly fuzzy matching if ID doesn't match exactly? 
  // Ideally subSkillId should be consistent.
  // The frontend calls it `activeProject.title` which might be just "Personal Portfolio Website".
  // The roadmap subSkills usually have IDs like "web-development-0".
  // We need to be careful about ID matching.
  // For now, let's assume `subSkillId` passed from `projects.js` matches what's used in `User` progress.

  let subSkillProgress = skillProgress.subSkillsProgress.find(ssp =>
    ssp.subSkillId === subSkillId || ssp.subSkillName === subSkillId
  );

  if (!subSkillProgress) {
    // If not found, create it (it might be a project-only sub-skill?)
    subSkillProgress = {
      subSkillId,
      subSkillName: subSkillId, // fallback
      microSkillsProgress: [],
      isUnlocked: true
    };
    skillProgress.subSkillsProgress.push(subSkillProgress);
  }

  subSkillProgress.projectSubmitted = true;
  subSkillProgress.projectScore = score;
  subSkillProgress.projectPassed = passed;

  if (passed) {
    subSkillProgress.isCompleted = true; // Completing project completes the sub-skill?
    subSkillProgress.completedAt = new Date();
  }

  skillProgress.lastUpdated = new Date();
  this.markModified('skillProgress'); // Ensure mongoose detects change in nested array
  return this.save();
};

module.exports = mongoose.model('User', userSchema);
