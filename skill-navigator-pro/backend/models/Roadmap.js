const mongoose = require('mongoose');

const subSkillSchema = new mongoose.Schema({
    id: String, // e.g. "javascript-backend-0"
    name: String,
    description: String,
    order: Number,
    isUnlocked: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false }
});

const topicSchema = new mongoose.Schema({
    topic_name: String,
    sub_skills: [String]
});

const roadmapLevelSchema = new mongoose.Schema({
    level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'], // Prompt might return "Beginner | Intermediate", need to be loose? User said "Beginner | Intermediate | Advanced"
        required: true
    },
    // The prompt returns topics as objects now
    topics: [topicSchema],
    projects: [String] // Prompt returns "projects": []
});

const roadmapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: true,
        unique: true, // Validate uniqueness at skill level
        lowercase: true,
        trim: true
    },
    detectedDomain: { type: String, default: 'General' },
    roadmap: [roadmapLevelSchema], // The tiered structure
    subSkills: [subSkillSchema], // The flat list of sub-skills for easier tracking if needed
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
