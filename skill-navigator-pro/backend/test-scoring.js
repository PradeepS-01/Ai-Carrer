const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const geminiService = require('./services/gemini');

console.log('Current directory:', __dirname);
console.log('GEMINI_API_KEY loaded:', !!process.env.GEMINI_API_KEY);

async function testHelp() {
    console.log('Testing Gemini Scoring...');

    const mockSubmission = {
        projectTitle: "Simple Todo App",
        skillDomain: "Web Development",
        techStack: ["HTML", "CSS", "JavaScript"],
        features: ["Add todo", "Delete todo"],
        difficulty: "Beginner",
        description: "A simple todo list application.",
        submissionType: "code",
        content: "<html>...</html>",
        skill: "Web Development",
        subSkill: "Frontend"
    };

    try {
        const result = await geminiService.evaluateProject(mockSubmission);
        console.log('--- Evaluation Result ---');
        console.log(JSON.stringify(result, null, 2));

        if (result.finalScore && result.detailedScore) {
            console.log('✅ Scoring structure valid');
        } else {
            console.error('❌ Scoring structure invalid');
        }

        console.log('\nTesting Roadmap Generation...');
        const roadmap = await geminiService.generatePersonalizedRoadmap(
            "Web Development",
            result.classification || "Beginner",
            result.feedback
        );

        console.log('--- Roadmap Result ---');
        console.log(JSON.stringify(roadmap, null, 2));

        if (roadmap.modules && roadmap.modules.length > 0) {
            console.log('✅ Roadmap generation valid');
        } else {
            console.error('❌ Roadmap generation invalid');
        }

    } catch (error) {
        console.error('Test Failed:', error);
    }
}

testHelp();
