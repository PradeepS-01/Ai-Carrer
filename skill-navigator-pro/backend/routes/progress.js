const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Update skill progress
router.post('/update', async (req, res) => {
  try {
    const { userId, skill, subSkillId, microSkillId, microSkillTitle, domain, completedTopics, totalTopics } = req.body;

    console.log('Progress update request:', { userId, skill, subSkillId, microSkillId });

    if (!userId || !skill) {
      return res.status(400).json({ error: 'User ID and skill are required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Handle new micro-skill progress
    if (subSkillId && microSkillId) {
      await user.updateMicroSkillProgress(skill, subSkillId, microSkillId, microSkillTitle || 'Unknown Topic');

      // Return the updated specific skill progress
      const skillProgress = user.skillProgress.find(sp => sp.skill.toLowerCase() === skill.toLowerCase());
      return res.json({ success: true, skillProgress });
    }

    // Fallback/Legacy: Handle broad topic list updates
    const existingIndex = user.skillProgress.findIndex(
      (sp) => sp.skill.toLowerCase() === skill.toLowerCase()
    );

    const completionPercentage = totalTopics > 0
      ? Math.round((completedTopics.length / totalTopics) * 100)
      : 0;

    if (existingIndex > -1) {
      user.skillProgress[existingIndex] = {
        ...user.skillProgress[existingIndex].toObject(),
        skill,
        domain: domain || user.skillProgress[existingIndex].domain,
        completedTopics: completedTopics || [], // simple array fallback
        totalTopics: totalTopics || user.skillProgress[existingIndex].totalTopics,
        completionPercentage,
        lastUpdated: Date.now()
      };
    } else {
      user.skillProgress.push({
        skill,
        domain: domain || '',
        completedTopics: completedTopics || [],
        totalTopics: totalTopics || 15,
        completionPercentage,
        lastUpdated: Date.now()
      });
    }

    await user.save();
    res.json({ success: true, skillProgress: user.skillProgress });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user progress
router.get('/:userId', async (req, res) => {
  try {
    console.log('Fetching progress for user:', req.params.userId);

    const user = await User.findById(req.params.userId).select('skillProgress');
    if (!user) {
      console.log('User not found for progress retrieval:', req.params.userId);
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('User found, skillProgress count:', user.skillProgress.length);
    // console.log('Skill progress data:', user.skillProgress);

    res.json({ skillProgress: user.skillProgress });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete skill progress
router.delete('/:userId/:skill', async (req, res) => {
  try {
    const { userId, skill } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.skillProgress = user.skillProgress.filter(
      (sp) => sp.skill.toLowerCase() !== skill.toLowerCase()
    );

    await user.save();

    res.json({ success: true, skillProgress: user.skillProgress });
  } catch (error) {
    console.error('Delete progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
