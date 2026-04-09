const express = require('express');
const router = express.Router();
const geminiService = require('../services/gemini');
const githubService = require('../services/github');
const ProjectSubmission = require('../models/ProjectSubmission');

const projectTemplates = {
  // Frontend related
  'html': {
    title: 'Personal Portfolio Website',
    description: 'Create a responsive personal portfolio with sections for About, Skills, Projects, and Contact.',
    requirements: ['Semantic HTML5 elements', 'At least 4 sections', 'Navigation menu', 'Contact form', 'Responsive images'],
    skillDomain: 'Frontend Development',
    techStack: ['HTML5', 'CSS3', 'Responsive Design'],
    difficulty: 'Beginner'
  },
  'css': {
    title: 'CSS Art Gallery',
    description: 'Build a beautiful art gallery page with advanced CSS styling and animations.',
    requirements: ['Flexbox or Grid layout', 'CSS animations', 'Hover effects', 'Responsive design', 'Custom color scheme'],
    skillDomain: 'Web Design',
    techStack: ['CSS3', 'Flexbox', 'CSS Grid', 'Keyframes'],
    difficulty: 'Intermediate'
  },
  'javascript': {
    title: 'Interactive Quiz App',
    description: 'Create a quiz application with multiple questions, scoring, and timer.',
    requirements: ['DOM manipulation', 'Event handling', 'Score tracking', 'Timer functionality', 'Results display'],
    skillDomain: 'Software Development',
    techStack: ['JavaScript ES6+', 'DOM API', 'Web Storage'],
    difficulty: 'Intermediate'
  },
  'react': {
    title: 'Task Management Dashboard',
    description: 'Build a full-featured task management app with React.',
    requirements: ['Component architecture', 'State management', 'CRUD operations', 'Filtering/sorting', 'Local storage persistence'],
    skillDomain: 'Frontend Frameworks',
    techStack: ['React', 'Hooks', 'Context API', 'Tailwind CSS'],
    difficulty: 'Advanced'
  },

  // Backend related
  'node': {
    title: 'REST API Server',
    description: 'Create a RESTful API with Express.js for a blog system.',
    requirements: ['CRUD endpoints', 'Error handling', 'Input validation', 'Authentication', 'API documentation'],
    skillDomain: 'Backend Development',
    techStack: ['Node.js', 'Express', 'JWT', 'REST API'],
    difficulty: 'Advanced'
  },
  'database': {
    title: 'Database Design Project',
    description: 'Design and implement a database for an e-commerce system.',
    requirements: ['ER diagram', 'Normalized schema', 'Relationships', 'Indexes', 'Sample queries'],
    skillDomain: 'Data Architecture',
    techStack: ['SQL/NoSQL', 'Database Design', 'Optimization'],
    difficulty: 'Intermediate'
  },
  'api': {
    title: 'API Integration Service',
    description: 'Build a service that integrates multiple third-party APIs.',
    requirements: ['Multiple API calls', 'Data aggregation', 'Error handling', 'Rate limiting', 'Caching'],
    skillDomain: 'System Integration',
    techStack: ['API Design', 'JSON', 'Async/Await', 'Axios'],
    difficulty: 'Advanced'
  },

  // Programming languages
  'python': {
    title: 'Data Processing Script',
    description: 'Create a Python script for processing and analyzing data.',
    requirements: ['File handling', 'Data parsing', 'Statistical analysis', 'Report generation', 'Error handling'],
    skillDomain: 'Data Processing',
    techStack: ['Python', 'Pandas', 'File I/O'],
    difficulty: 'Intermediate'
  },
  'java': {
    title: 'Console Banking Application',
    description: 'Build a banking system with account management.',
    requirements: ['OOP principles', 'Account operations', 'Transaction history', 'Data persistence', 'Input validation'],
    skillDomain: 'Software Engineering',
    techStack: ['Java', 'OOP', 'Exception Handling'],
    difficulty: 'Intermediate'
  },

  // Data Science
  'data': {
    title: 'Mini Prediction Model',
    description: 'Build a simple machine learning model for prediction.',
    requirements: ['Data preprocessing', 'Feature selection', 'Model training', 'Evaluation metrics', 'Prediction interface'],
    skillDomain: 'Data Science',
    techStack: ['Python', 'Scikit-learn', 'NumPy'],
    difficulty: 'Advanced'
  },
  'visualization': {
    title: 'Interactive Dashboard',
    description: 'Create an interactive data visualization dashboard.',
    requirements: ['Multiple chart types', 'Interactive filters', 'Real-time updates', 'Export functionality', 'Responsive layout'],
    skillDomain: 'Data Visualization',
    techStack: ['D3.js', 'Chart.js', 'SVG'],
    difficulty: 'Intermediate'
  },

  // DevOps/Cloud
  'cloud': {
    title: 'Cloud Deployment Project',
    description: 'Deploy a web application to cloud infrastructure.',
    requirements: ['Cloud setup', 'CI/CD pipeline', 'Environment config', 'Monitoring', 'Documentation'],
    skillDomain: 'DevOps',
    techStack: ['AWS/GCP/Azure', 'CI/CD', 'Linux'],
    difficulty: 'Advanced'
  },
  'docker': {
    title: 'Containerized Application',
    description: 'Containerize a multi-service application.',
    requirements: ['Dockerfile creation', 'Docker Compose', 'Networking', 'Volume management', 'Production config'],
    skillDomain: 'Cloud Infrastructure',
    techStack: ['Docker', 'Containers', 'Microservices'],
    difficulty: 'Advanced'
  },

  // UI/UX
  'design': {
    title: 'App Wireframe Design',
    description: 'Design complete wireframes for a mobile application.',
    requirements: ['User research', 'Information architecture', 'Low-fidelity wireframes', 'High-fidelity mockups', 'Prototype'],
    skillDomain: 'UI Design',
    techStack: ['Figma/Adobe XD', 'Prototyping', 'Design Systems'],
    difficulty: 'Intermediate'
  },
  'ux': {
    title: 'UX Case Study',
    description: 'Complete a UX case study for an existing application redesign.',
    requirements: ['User research', 'Persona creation', 'User journey map', 'Usability testing', 'Final recommendations'],
    skillDomain: 'UX Research',
    techStack: ['Research Methods', 'User Testing', 'UX Patterns'],
    difficulty: 'Intermediate'
  },

  // Default
  'default': {
    title: 'Skill Demonstration Project',
    description: 'Create a project that demonstrates your understanding of the learned skills.',
    requirements: ['Apply core concepts', 'Best practices', 'Documentation', 'Clean code', 'Working demo'],
    skillDomain: 'General Development',
    techStack: ['Core Tools', 'Best Practices'],
    difficulty: 'Intermediate'
  },
};



router.post('/generate-details', async (req, res) => {
  try {
    const { skill, projectTitle, level } = req.body;

    if (!skill || !projectTitle) {
      return res.status(400).json({ error: 'Skill and project title are required' });
    }

    // STATIC logic instead of AI
    const normalizedSkill = skill.toLowerCase();
    let project = projectTemplates.default;

    for (const [key, template] of Object.entries(projectTemplates)) {
      if (normalizedSkill.includes(key)) {
        project = template;
        break;
      }
    }

    // Customize title if specific one provided, otherwise use template
    const finalProject = {
      ...project,
      title: projectTitle || project.title,
      id: `proj-${Date.now()}`,
      maxScore: 100,
      passingScore: 70
    };

    res.json({ project: finalProject });
  } catch (error) {
    console.error('Project details generation error:', error);
    res.status(500).json({ error: 'Failed to generate project details' });
  }
});

router.get('/:subSkill', (req, res) => {
  const { subSkill } = req.params;
  const normalizedSubSkill = subSkill.toLowerCase();

  let project = projectTemplates.default;

  for (const [key, template] of Object.entries(projectTemplates)) {
    if (normalizedSubSkill.includes(key)) {
      project = template;
      break;
    }
  }

  res.json({
    subSkill: subSkill,
    project: {
      ...project,
      id: `project-${normalizedSubSkill}`,
      passingScore: 75,
      maxScore: 100,
    },
  });
});

// POST /api/project/submit - Submit a project
router.post('/submit', async (req, res) => {
  try {
    const {
      userId, subSkill, skill, submissionType, content,
      projectTitle, skillDomain, techStack, features, difficulty, description, userNotes
    } = req.body;

    if (!subSkill || !submissionType || !content || !projectTitle) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate submission type
    const validTypes = ['code', 'url', 'file'];
    if (!validTypes.includes(submissionType)) {
      return res.status(400).json({ error: 'Invalid submission type' });
    }

    // If it's a URL, attempt to fetch contents for better AI evaluation
    let enhancedContent = content;
    if (submissionType === 'url') {
      try {
        console.log(`Fetching GitHub content for: ${content}`);
        const repoData = await githubService.getRepoContents(content);
        if (repoData) {
          enhancedContent = `GITHUB REPOSITORY URL: ${content}\n\nEXTRACTED CODE CONTENT:\n${repoData}`;
          console.log(`Successfully extracted GitHub content. Length: ${repoData.length} characters`);
        } else {
          console.log('GitHub extraction returned no content (empty repo or inaccessible)');
        }
      } catch (githubErr) {
        console.error('GitHub fetch failed:', githubErr.message);
        // Fallback to just the URL if fetch fails
      }
    }

    console.log('Sending submission for AI evaluation...');
    console.log('Content snippet (first 100 chars):', enhancedContent?.substring(0, 100) + '...');

    // Call Gemini to evaluate the project - THIS IS THE ONLY ALLOWED AI CALL
    let evaluation;
    try {
      evaluation = await geminiService.evaluateProject({
        projectTitle,
        skillDomain: skillDomain || 'General',
        techStack: Array.isArray(techStack) ? techStack : [techStack],
        features: Array.isArray(features) ? features : [features],
        difficulty,
        description,
        userNotes,
        submissionType,
        content: enhancedContent,
        skill,
        subSkill
      });
    } catch (aiError) {
      console.error("AI Evaluation failed (likely quota). Using fallback.", aiError);

      // Calculate a heuristic score based on content length and completeness (mock)
      const isLowSignal = !enhancedContent || enhancedContent.length < 100 || !enhancedContent.includes('\n');
      const contentScore = isLowSignal ? 0 : Math.min(10, Math.floor(enhancedContent.length / 500));
      const featuresScore = isLowSignal ? 0 : Math.min(10, (Array.isArray(features) ? features.length : 1) * 2);

      const baseScore = isLowSignal ? 10 : 30 + Math.floor(Math.random() * 10);
      const finalScore = baseScore + contentScore + featuresScore;

      // Fallback evaluation so user can still submit
      evaluation = {
        technical_score: finalScore,
        ai_probability: 0,
        human_probability: 100,
        quality_breakdown: {
          skillRelevance: isLowSignal ? 0 : 10,
          techStack: isLowSignal ? 0 : 10,
          features: Math.min(15, featuresScore + (isLowSignal ? 0 : 5)),
          complexity: isLowSignal ? 0 : 5,
          realWorldValue: isLowSignal ? 0 : 5
        },
        overall_feedback: "AI services are currently experiencing high traffic. Your project has been evaluated based on structure and completeness. Great effort!",
        human_indicators: ["Project structure present", "Key features identified"],
        ai_indicators: [],
        improvement_suggestions: [
          "Ensure code handles edge cases",
          "Add more detailed comments",
          "Consider performance optimizations"
        ]
      };
    }

    // Ensure evaluation has defaults to prevent undefined errors
    const evaluationSafe = {
      technical_score: Number(evaluation.technical_score || evaluation.finalScore || 0),
      ai_probability: Number(evaluation.ai_probability || 0),
      human_probability: Number(evaluation.human_probability || 0),
      quality_breakdown: {
        skillRelevance: Number(evaluation.quality_breakdown?.skillRelevance || 0),
        techStack: Number(evaluation.quality_breakdown?.techStack || 0),
        features: Number(evaluation.quality_breakdown?.features || 0),
        complexity: Number(evaluation.quality_breakdown?.complexity || 0),
        realWorldValue: Number(evaluation.quality_breakdown?.realWorldValue || 0)
      },
      overall_feedback: evaluation.overall_feedback || "Evaluation complete.",
      human_indicators: evaluation.human_indicators || [],
      ai_indicators: evaluation.ai_indicators || [],
      improvement_suggestions: evaluation.improvement_suggestions || []
    };

    const passed = evaluationSafe.technical_score >= 70;
    const classification = passed ? 'Intermediate' : 'Beginner';

    const result = new ProjectSubmission({
      userId,
      skill,
      subSkill,
      submissionType,
      content,
      projectTitle,
      skillDomain: skillDomain || 'General',
      techStack: Array.isArray(techStack) ? techStack : [techStack],
      features: Array.isArray(features) ? features : [features],
      difficulty,
      description,

      score: evaluationSafe.technical_score,
      detailedScore: evaluationSafe.quality_breakdown,

      aiProbability: evaluationSafe.ai_probability,
      humanProbability: evaluationSafe.human_probability,
      aiIndicators: evaluationSafe.ai_indicators,
      humanIndicators: evaluationSafe.human_indicators,
      overallFeedback: evaluationSafe.overall_feedback,
      improvementSuggestions: evaluationSafe.improvement_suggestions,

      passed,
      roadmapLevel: classification,
      feedback: {
        summary: evaluationSafe.overall_feedback,
        strengths: evaluationSafe.human_indicators,
        weaknesses: evaluationSafe.ai_indicators,
        improvements: evaluationSafe.improvement_suggestions
      },
      submittedAt: new Date()
    });

    await result.save();

    // Update User progress
    try {
      const User = require('../models/User');
      const user = await User.findById(userId);
      if (user) {
        await user.updateProjectProgress(skill, subSkill, result.score, passed);
      }
    } catch (err) {
      console.error('Failed to update user progress:', err);
    }

    res.json({
      submission: result,
      roadmap: null // No AI roadmap generation allowed
    });

  } catch (error) {
    console.error('Project submission error:', error);
    res.status(500).json({ error: 'Failed to process submission', details: error.message });
  }
});

function generateFeedback(score, passed) {
  if (score >= 90) {
    return {
      summary: 'Excellent work! Your project demonstrates outstanding understanding.',
      strengths: ['Clean code structure', 'Complete implementation', 'Good documentation'],
      improvements: ['Consider adding more edge case handling'],
    };
  } else if (score >= 80) {
    return {
      summary: 'Great job! Your project shows solid understanding of the concepts.',
      strengths: ['Good code organization', 'Meets requirements', 'Working implementation'],
      improvements: ['Add more comments', 'Consider edge cases'],
    };
  } else if (score >= 75) {
    return {
      summary: 'Good work! You passed and demonstrated competency.',
      strengths: ['Core functionality works', 'Basic requirements met'],
      improvements: ['Improve code structure', 'Add error handling', 'More testing needed'],
    };
  } else {
    return {
      summary: 'Keep trying! Review the concepts and resubmit.',
      strengths: ['Shows effort', 'Basic structure present'],
      improvements: ['Complete all requirements', 'Fix functionality issues', 'Review core concepts'],
    };
  }
}

module.exports = router;
