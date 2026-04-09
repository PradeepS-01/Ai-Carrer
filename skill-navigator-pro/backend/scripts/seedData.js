require('dotenv').config({ path: '../.env' });
const connectDB = require('../config/db');
const Roadmap = require('../models/Roadmap');
const LearningGuide = require('../models/LearningGuide');



const roadmaps = [
    {
        skill: 'react',
        detectedDomain: 'Frontend Development',
        roadmap: [
            {
                level: 'Beginner',
                topics: [
                    { topic_name: 'Fundamentals', sub_skills: ['JSX', 'Components', 'Props & State', 'Events'] },
                    { topic_name: 'Hooks Basics', sub_skills: ['useState', 'useEffect'] }
                ],
                projects: ['To-Do List', 'Counter App']
            },
            {
                level: 'Intermediate',
                topics: [
                    { topic_name: 'Advanced Hooks', sub_skills: ['useContext', 'useReducer', 'Custom Hooks'] },
                    { topic_name: 'Routing', sub_skills: ['React Router'] },
                    { topic_name: 'State Management', sub_skills: ['Redux Toolkit', 'Context API'] }
                ],
                projects: ['E-commerce Cart', 'Blog with API']
            },
            {
                level: 'Advanced',
                topics: [
                    { topic_name: 'Performance', sub_skills: ['useMemo', 'useCallback', 'Code Splitting'] },
                    { topic_name: 'Testing', sub_skills: ['Jest', 'React Testing Library'] },
                    { topic_name: 'SSR/SSG', sub_skills: ['Next.js Basics'] }
                ],
                projects: ['Full Stack Dashboard', 'Real-time Chat App']
            }
        ]
    },
    {
        skill: 'python',
        detectedDomain: 'Backend & Data Science',
        roadmap: [
            {
                level: 'Beginner',
                topics: [
                    { topic_name: 'Syntax & Basics', sub_skills: ['Variables', 'Loops', 'Functions', 'Data Types'] },
                    { topic_name: 'Data Structures', sub_skills: ['Lists', 'Dictionaries', 'Sets', 'Tuples'] }
                ],
                projects: ['Number Guessing Game', 'Calculator']
            },
            {
                level: 'Intermediate',
                topics: [
                    { topic_name: 'OOP', sub_skills: ['Classes', 'Inheritance', 'Polymorphism'] },
                    { topic_name: 'File Handling & Modules', sub_skills: ['Reading/Writing Files', 'Importing Modules'] }
                ],
                projects: ['Library Management System', 'Web Scraper']
            },
            {
                level: 'Advanced',
                topics: [
                    { topic_name: 'Web Frameworks', sub_skills: ['Flask', 'Django'] },
                    { topic_name: 'Data Science Basics', sub_skills: ['NumPy', 'Pandas'] }
                ],
                projects: ['REST API Service', 'Data Visualization Dashboard']
            }
        ]
    },
    // Add other 8 skills similarly (simplified for brevity in this initial seed, can expand)
    {
        skill: 'java',
        detectedDomain: 'Software Development',
        roadmap: [
            { level: 'Beginner', topics: [{ topic_name: 'Core Java', sub_skills: ['Syntax', 'OOP Basics', 'Control Flow'] }], projects: ['Console Banking App'] },
            { level: 'Intermediate', topics: [{ topic_name: 'Collections & Streams', sub_skills: ['ArrayList', 'HashMap', 'Stream API'] }], projects: ['Employee Management System'] },
            { level: 'Advanced', topics: [{ topic_name: 'Spring Framework', sub_skills: ['Dependency Injection', 'Spring Boot'] }], projects: ['Microservices Demo'] }
        ]
    }
];

const learningGuides = [
    {
        skillId: 'react',
        subSkillId: 'components',
        topic: 'Components',
        definition: 'Components are independent and reusable bits of code. They serve the same purpose as JavaScript functions, but work in isolation and return HTML.',
        why_it_is_used: 'To split the UI into independent, reusable pieces, and think about each piece in isolation.',
        syntax: 'function Welcome(props) {\n  return <h1>Hello, {props.name}</h1>;\n}',
        example_code: 'function App() {\n  return (\n    <div>\n      <Welcome name="Sara" />\n      <Welcome name="Cahal" />\n    </div>\n  );\n}',
        real_world_use_case: 'Building a button or a navigation bar that appears on multiple pages.',
        practice_exercises: ['Create a ProfileCard component', 'Create a reusable Button component'],
        common_mistakes: ['Modifying props strictly (Use state instead)', 'Not capitalizing component names'],
        interview_questions: ['What is the difference between Functional and Class components?', 'What are Pure Components?']
    }
];

const seedDB = async () => {
    try {
        console.log('Connecting to MongoDB Atlas...');
        await connectDB();

        // Clear existing (optional, but good for clean state)
        // await Roadmap.deleteMany({});
        // await LearningGuide.deleteMany({});

        for (const map of roadmaps) {
            // Upsert Roadmaps
            const existing = await Roadmap.findOne({ skill: map.skill });
            if (!existing) {
                // Flatten subskills for the flat list model requirement
                const flatSubSkills = [];
                let order = 1;
                map.roadmap.forEach(level => {
                    level.topics.forEach(topic => {
                        topic.sub_skills.forEach(sub => {
                            flatSubSkills.push({
                                id: sub.toLowerCase().replace(/\s+/g, '-'),
                                name: sub,
                                description: `Learn ${sub}`,
                                order: order++,
                                isUnlocked: order === 2, // First one unlocked
                                isCompleted: false
                            });
                        });
                    });
                });

                await Roadmap.create({ ...map, subSkills: flatSubSkills });
                console.log(`Seeded Roadmap: ${map.skill}`);
            } else {
                console.log(`Roadmap already exists: ${map.skill}`);
            }
        }

        for (const guide of learningGuides) {
            const existing = await LearningGuide.findOne({ subSkillId: guide.subSkillId });
            if (!existing) {
                await LearningGuide.create(guide);
                console.log(`Seeded Guide: ${guide.topic}`);
            }
        }

        console.log('Seeding Completed');
        process.exit(0);
    } catch (error) {
        console.error('Seeding Error:', error);
        process.exit(1);
    }
};

seedDB();
