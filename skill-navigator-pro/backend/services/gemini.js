const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';
const GEMINI_FALLBACK_KEY = 'AIzaSyDbn5R6-hl8O6dinf1ckea_WpCfGreuDpM';

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || GEMINI_FALLBACK_KEY;
    this.roadmapApiKey = process.env.GEMINI_ROADMAP_API_KEY || this.apiKey;
    this.learningApiKey = process.env.GEMINI_LEARNING_API_KEY || this.apiKey;
  }

  async generateContent(prompt, keyType = 'default', maxTokens = 8192) {
    let key;
    if (keyType === 'roadmap') key = this.roadmapApiKey;
    else if (keyType === 'learning') key = this.learningApiKey;
    else key = this.apiKey;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${key}`;

    if (!key) {
      throw new Error(`API Key for ${keyType} is not configured`);
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: maxTokens
          },
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Gemini API error:', error);
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error('No content generated');
      }

      return text;
    } catch (error) {
      console.error('Gemini service error:', error);
      throw error;
    }
  }

  // Parse JSON from Gemini response (handles markdown code blocks and surrounding text)
  parseJsonResponse(text) {
    if (!text) return null;

    try {
      // 1. Try absolute direct parse
      return JSON.parse(text.trim());
    } catch (e) {
      try {
        // 2. Remove markdown code blocks if present
        const cleanedText = text.trim().replace(/^```json\s*|```\s*$/g, '');
        return JSON.parse(cleanedText);
      } catch (e2) {
        try {
          // 3. Extract the first block starting with { or [
          const startBrace = text.indexOf('{');
          const startBracket = text.indexOf('[');
          const start = (startBrace !== -1 && (startBracket === -1 || startBrace < startBracket)) ? startBrace : startBracket;

          const endBrace = text.lastIndexOf('}');
          const endBracket = text.lastIndexOf(']');
          const end = (endBrace !== -1 && (endBracket === -1 || endBrace > endBracket)) ? endBrace : endBracket;

          if (start !== -1 && end !== -1 && end > start) {
            const jsonStr = text.substring(start, end + 1);
            const parsed = JSON.parse(jsonStr);
            // If it's an array but we expect an object, take the first item
            return Array.isArray(parsed) ? parsed[0] : parsed;
          }
          throw new Error('No valid JSON block found');
        } catch (e3) {
          console.error('Failed to parse JSON response. Original text snippet:', text.substring(0, 500));
          throw new Error('AI response was not valid JSON or was truncated');
        }
      }
    }
  }

  // Evaluate project submission
  async evaluateProject(submission) {
    const isUrl = submission.submissionType === 'url';

    const prompt = `You are a senior software engineer and technical architect performing a project evaluation.

PROJECT CONTEXT (ASSIGNMENT):
- Title: ${submission.projectTitle}
- Skill Domain: ${submission.skillDomain}
- Target Tech Stack: ${Array.isArray(submission.techStack) ? submission.techStack.join(', ') : submission.techStack}
- Requirements: ${Array.isArray(submission.features) ? submission.features.join(', ') : submission.features}
- Difficulty Level: ${submission.difficulty}
- Assigned Description: ${submission.description}

SUBMISSION DETAILS:
- Developer's Implementation Notes: ${submission.userNotes || 'No notes provided.'}
- Type: ${submission.submissionType === 'url' ? 'GitHub/Repository Link' : 'Source Code Snippet'}
- Content: ${submission.content}

EVALUATION CRITERIA:
1. Technical Score (0-100): Overall implementation quality.
2. Human vs AI Probability: Detect if the code/structure shows signs of automated generation (boilerplate, generic naming) or human ingenuity (specific problem solving, unique structure).
3. Quality Breakdown (MUST BE RIGOROUS):
   - skillRelevance (0-25): COMPLIANCE CHECK. Does this submission actually match the assigned Title, Domain, and requirements? If the user submitted a project for a completely different topic (e.g., submitting a Portfolio for a Blog assignment), this score MUST be 0-5.
   - techStack (0-20): Proper usage of the requested technologies.
   - features (0-25): Implementation of the specific required features listed in the requirements.
   - complexity (0-20): Depth and technical challenge.
   - realWorldValue (0-10): Practicality and utility.

${isUrl ? `SPECIAL NOTE: The user submitted a REPOSITORY URL. 
- You MUST verify if the repository content (extracted below) and the URL name match the assigned PROJECT CONTEXT.
- If the repository is clearly for a different project than what was assigned, give a failing score for 'skillRelevance' and 'features'.
- Be skeptical of professional-looking boilerplate that contains no actual logic related to the assignment.` : `Analyze the provided SOURCE CODE. 
- You MUST verify if the code implements the specific requirements from the PROJECT CONTEXT.
- If the code is for a different topic, give a failing score for 'skillRelevance' and 'features'.`}

Rules:
- STRICT RELEVANCE: If the project is for the wrong topic, the 'technical_score' MUST be below 40, regardless of the code quality.
- NO CODE PENALTY: If the submission contains ONLY a README or documentation without actual implementation code (JavaScript, Python, etc.), the 'technical_score' MUST be below 20. A README is not a project.
- IMPLEMENTATION CHECK: Look for actual logic, components, or functions. If you only see placeholders or generic descriptions of what the code "will do", it is a failure.
- Ensure the user isn't trying to 'game' the system by submitting an unrelated project or generic boilerplate.
- Be fair but firm. If the work is good but WRONG for this assignment, it should not pass.
- Return ONLY valid JSON.

JSON Format:
{
  "ai_probability": 0-100,
  "human_probability": 0-100,
  "ai_indicators": ["list specific signs of AI generation if any"],
  "human_indicators": ["list specific signs of human effort/originality"],
  "overall_feedback": "Detailed summary of the evaluation",
  "improvement_suggestions": ["Actionable steps for growth"],
  "technical_score": 0-100, 
  "quality_breakdown": {
     "skillRelevance": 0-25,
     "techStack": 0-20,
     "features": 0-25,
     "complexity": 0-20,
     "realWorldValue": 0-10
  }
}`;

    const response = await this.generateContent(prompt, 'default', 4096);
    return this.parseJsonResponse(response);
  }

  async generateLearningGuide(skill, subSkill) {
    const prompt = `SYSTEM: You are a technical data generator. Output ONLY a single JSON object. No preamble, no postscript, no markdown formatting.

Objective: Generate a concise technical learning guide for "${subSkill}" within "${skill}".

JSON SCHEMA:
{
  "topic": "${subSkill}",
  "definition": "Strictly 2 sentences explaining the concept clearly.",
  "why_it_is_used": "1 sentence on its importance.",
  "syntax": "A clean, concise code template or CLI example.",
  "example_code": "A short, complete, runnable code snippet demonstrating the topic.",
  "real_world_use_case": "1 sentence practical example.",
  "common_mistakes": ["Mistake 1", "Mistake 2", "Mistake 3"],
  "practice_exercises": ["Exercise 1", "Exercise 2", "Exercise 3"],
  "quiz": { 
    "question": "One clear technical multiple-choice question.", 
    "options": ["A", "B", "C", "D"], 
    "correctAnswerIndex": 0
  },
  "interview_questions": ["Question 1", "Question 2", "Question 3"]
}

STRICT CONSTRAINTS:
- Do NOT return an array []. Return only the {} object.
- Keep the example_code under 15 lines.
- Ensure all JSON property names match the schema exactly.
- If it is Docker, use valid Dockerfile or CLI syntax.`;

    const response = await this.generateContent(prompt, 'learning', 2500);
    return this.parseJsonResponse(response);
  }

  async generateRoadmap(skill) {
    const prompt = `You are a world-class technical curriculum architect.
Generate a comprehensive, professional learning roadmap for the skill: "${skill}".

The roadmap should be structured into 3 distinct mastery phases:
1. Beginner (Foundations & Core Concepts)
2. Intermediate (Practical Application & Specialized Tools)
3. Advanced (Optimization, Architecture, & Mastery)

Requirements:
- For each phase, provide 5 high-impact topics (sub-skills) that are industry-standard.
- For each phase, provide 3 realistic, portfolio-worthy project ideas.
- Ensure the topics are modern (as of 2024-2025 standards).
- Include specific "sub_skills" or "keywords" for each topic to help guide the student.

Return ONLY a JSON object in this exact format:
{
  "skill": "${skill}",
  "detectedDomain": "e.g., Frontend Development, Systems Engineering, etc.",
  "roadmap": [
    {
      "level": "Beginner",
      "topics": [
        { "topic_name": "Topic Name", "sub_skills": ["Key Detail 1", "Key Detail 2"] }
      ],
      "projects": ["Comprehensive Project A", "Project B", "Project C"]
    },
    ...
  ]
}

Return ONLY valid JSON. Avoid any markdown formatting like \`\`\`json.`;

    const response = await this.generateContent(prompt, 'roadmap', 2048);
    return this.parseJsonResponse(response);
  }
}

module.exports = new GeminiService();
