const express = require('express');
const router = express.Router();
const geminiService = require('../services/gemini');
const Roadmap = require('../models/Roadmap');

router.post('/', async (req, res) => {
  try {
    const { skill } = req.body;

    if (!skill) {
      return res.status(400).json({ error: 'Skill is required' });
    }

    const normalizedSkill = skill.toLowerCase().trim();

    // Check MongoDB for existing roadmap
    let roadmap = await Roadmap.findOne({ skill: normalizedSkill });

    if (roadmap) {
      console.log(`Returning cached roadmap from DB for: ${normalizedSkill}`);
      return res.json(roadmap);
    }

    // AI Generation Fallback
    console.log(`Generating AI roadmap for: ${normalizedSkill}`);
    const aiRoadmap = await geminiService.generateRoadmap(normalizedSkill);

    if (!aiRoadmap) {
      return res.status(500).json({ error: 'Failed to generate AI roadmap' });
    }

    // Save to DB for future use
    const newRoadmap = new Roadmap({
      skill: normalizedSkill,
      detectedDomain: aiRoadmap.detectedDomain || 'General',
      roadmap: aiRoadmap.roadmap,
      subSkills: flattenSubSkills(aiRoadmap.roadmap, normalizedSkill)
    });

    await newRoadmap.save();
    return res.json(newRoadmap);

  } catch (error) {
    console.error('Roadmap fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch roadmap', details: error.message });
  }
});

// Helper to flatten tiered roadmap into subSkills list for the model
function flattenSubSkills(roadmapLevels, skill) {
  const subSkills = [];
  let counter = 0;

  roadmapLevels.forEach(level => {
    level.topics.forEach(topic => {
      subSkills.push({
        id: `${skill}-${counter++}`,
        name: topic.topic_name,
        description: Array.isArray(topic.sub_skills) ? topic.sub_skills.join(', ') : topic.sub_skills,
        order: counter,
        isUnlocked: counter === 1,
        isCompleted: false
      });
    });
  });

  return subSkills;
}


function generateFallbackRoadmap(skill) {
  const skillName = skill || 'Programming';
  return {
    skill: skillName,
    domain: `${skillName} Development`,
    subSkills: [
      { id: `${skillName}-0`, name: 'Fundamentals', description: 'Core concepts and basics', order: 1, isUnlocked: true, isCompleted: false },
      { id: `${skillName}-1`, name: 'Intermediate Concepts', description: 'Building on the basics', order: 2, isUnlocked: false, isCompleted: false },
      { id: `${skillName}-2`, name: 'Advanced Topics', description: 'Expert-level knowledge', order: 3, isUnlocked: false, isCompleted: false },
      { id: `${skillName}-3`, name: 'Best Practices', description: 'Industry standards and patterns', order: 4, isUnlocked: false, isCompleted: false },
      { id: `${skillName}-4`, name: 'Real-world Projects', description: 'Practical applications', order: 5, isUnlocked: false, isCompleted: false },
    ],
  };
}

module.exports = router;
