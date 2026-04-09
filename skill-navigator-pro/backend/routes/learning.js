const express = require('express');
const router = express.Router();
const LearningGuide = require('../models/LearningGuide');
const geminiService = require('../services/gemini');

// Generate (Fetch) learning content for a sub-skill
router.post('/generate', async (req, res) => {
    try {
        const { skill, subSkill } = req.body;

        if (!skill || !subSkill) {
            return res.status(400).json({ error: 'Skill and sub-skill are required' });
        }

        const normalizedSubSkillId = `${skill.toLowerCase().trim()}-${subSkill.toLowerCase().replace(/\s+/g, '-')}`;

        // Check MongoDB for existing guide
        let guide = await LearningGuide.findOne({ subSkillId: normalizedSubSkillId });

        if (!guide) {
            // Try finding by topic (case insensitive) just in case
            guide = await LearningGuide.findOne({ topic: { $regex: new RegExp(`^${subSkill}$`, 'i') } });
        }

        if (guide) {
            console.log(`Returning cached learning guide from DB for: ${normalizedSubSkillId}`);
            return res.json(guide);
        }

        // AI Generation Path
        console.log(`Generating AI learning guide for: ${subSkill} (${skill})`);
        try {
            const aiGuide = await geminiService.generateLearningGuide(skill, subSkill);

            if (!aiGuide) {
                return res.status(500).json({ error: 'Failed to generate AI learning guide' });
            }

            // Save to DB for future use
            const newGuide = new LearningGuide({
                skillId: skill.toLowerCase().trim(),
                subSkillId: normalizedSubSkillId,
                topic: aiGuide.topic || subSkill,
                definition: aiGuide.definition,
                why_it_is_used: aiGuide.why_it_is_used,
                syntax: aiGuide.syntax,
                example_code: aiGuide.example_code,
                real_world_use_case: aiGuide.real_world_use_case,
                practice_exercises: aiGuide.practice_exercises || [],
                common_mistakes: aiGuide.common_mistakes || [],
                interview_questions: aiGuide.interview_questions || [],
                quiz: aiGuide.quiz || null
            });

            await newGuide.save();
            return res.json(newGuide);

        } catch (aiError) {
            console.error('AI Generation error for learning guide:', aiError);
            return res.status(404).json({
                error: 'Learning guide not found',
                message: 'AI generation failed. Please try again later.'
            });
        }

    } catch (error) {
        console.error('Learning content error:', error);
        res.status(500).json({ error: 'Failed to fetch content' });
    }
});

module.exports = router;
