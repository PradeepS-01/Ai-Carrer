const mongoose = require('mongoose');

const learningGuideSchema = new mongoose.Schema({
    skillId: { type: String, required: true },
    subSkillId: { type: String, required: true, unique: true },

    // New fields from User Prompt
    topic: { type: String, required: true }, // was title
    definition: String, // was description
    why_it_is_used: String,
    syntax: String,
    example_code: String,
    real_world_use_case: String,

    practice_exercises: [String],
    common_mistakes: [String],
    interview_questions: [String],

    // New Quiz field for unlocking progress
    quiz: {
        question: String,
        options: [String],
        correctAnswerIndex: Number
    },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LearningGuide', learningGuideSchema);
