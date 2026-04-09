const mongoose = require('mongoose');
const Roadmap = require('../backend/models/Roadmap');
const LearningGuide = require('../backend/models/LearningGuide');
require('dotenv').config({ path: './backend/.env' });

const predefinedSkills = [
    {
        skill: 'react',
        detectedDomain: 'Frontend Development',
        roadmap: [
            {
                level: 'Beginner',
                topics: [
                    { topic_name: 'JSX Syntax', sub_skills: [] },
                    { topic_name: 'Functional Components', sub_skills: [] },
                    { topic_name: 'useState Hook', sub_skills: [] }
                ],
                projects: ['Build a Personal Bio Caard']
            },
            {
                level: 'Intermediate',
                topics: [
                    { topic_name: 'useEffect Hook', sub_skills: [] },
                    { topic_name: 'Context API', sub_skills: [] }
                ],
                projects: ['Task Tracker App']
            },
            {
                level: 'Advanced',
                topics: [
                    { topic_name: 'Custom Hooks', sub_skills: [] },
                    { topic_name: 'Performance Optimization', sub_skills: [] }
                ],
                projects: ['E-commerce Dashboard']
            }
        ]
    },
    {
        skill: 'node.js',
        detectedDomain: 'Backend Development',
        roadmap: [
            {
                level: 'Beginner',
                topics: [
                    { topic_name: 'Node.js Modules', sub_skills: [] },
                    { topic_name: 'File System Operations', sub_skills: [] }
                ],
                projects: ['CLI File Manager']
            },
            {
                level: 'Intermediate',
                topics: [
                    { topic_name: 'Express Server', sub_skills: [] },
                    { topic_name: 'REST API Design', sub_skills: [] }
                ],
                projects: ['Blog API']
            }
        ]
    },
    {
        skill: 'mongodb',
        detectedDomain: 'Database',
        roadmap: [
            {
                level: 'Beginner',
                topics: [
                    { topic_name: 'Collections & Documents', sub_skills: [] },
                    { topic_name: 'CRUD Operations', sub_skills: [] }
                ],
                projects: ['User Database']
            }
        ]
    },
    {
        skill: 'mern stack',
        detectedDomain: 'Full Stack',
        roadmap: [
            {
                level: 'Beginner',
                topics: [
                    { topic_name: 'React Fundamentals', sub_skills: [] },
                    { topic_name: 'Node.js Basics', sub_skills: [] },
                    { topic_name: 'MongoDB Atlas Setup', sub_skills: [] }
                ],
                projects: ['Simple To-Do App']
            },
            {
                level: 'Intermediate',
                topics: [
                    { topic_name: 'Connecting Frontend to Backend', sub_skills: [] },
                    { topic_name: 'JWT Authentication', sub_skills: [] }
                ],
                projects: ['Auth System']
            }
        ]
    }
];

const learningGuides = [
    {
        skillId: 'react',
        subSkillId: 'jsx-syntax',
        topic: 'JSX Syntax',
        definition: 'JSX is a syntax extension for JavaScript that allows you to write HTML-like markup within a JavaScript file.',
        why_it_is_used: 'It makes writing React components easier and more intuitive by allowing you to visualize the UI structure directly in Javascript.',
        syntax: 'const element = <h1>Hello, world!</h1>;',
        example_code: `function Welcome() {
  return <h1>Hello, World</h1>;
}`,
        real_world_use_case: 'Used effectively in every React application to define the structure of the UI.',
        common_mistakes: ['Returning multiple elements without a parent wrapper', 'Using class instead of className'],
        practice_exercises: ['Create a simple JSX element reflecting your name', 'Embed a variable in JSX'],
        interview_questions: ['What is JSX and why do we use it?', 'Can browsers read JSX directly?']
    },
    {
        skillId: 'react',
        subSkillId: 'functional-components',
        topic: 'Functional Components',
        definition: 'Functional components are JavaScript functions that return JSX. They are the standard way to write components in modern React.',
        why_it_is_used: 'They are simpler to read, test, and maintain compared to class components, and support Hooks.',
        syntax: `function MyComponent(props) {
  return <div>{props.name}</div>;
}`,
        example_code: `function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}
export default Greeting;`,
        real_world_use_case: 'Building reusable UI elements like buttons, cards, and input fields.',
        common_mistakes: ['Modifying props directly', 'Forgetting to export the component'],
        practice_exercises: ['Build a UserCard component', 'Create a Button component with props'],
        interview_questions: ['What is the difference between functional and class components?', 'What are props?']
    },
    {
        skillId: 'react',
        subSkillId: 'usestate-hook',
        topic: 'useState Hook',
        definition: 'useState is a Hook that lets you add React state to function components.',
        why_it_is_used: 'To keep track of data that changes over time (like user input or toggle status) and trigger re-renders.',
        syntax: 'const [state, setState] = useState(initialValue);',
        example_code: `import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}`,
        real_world_use_case: 'Handling form inputs, toggling modals, managing counters.',
        common_mistakes: ['Mutating state directly (state = 5)', 'Putting hooks inside conditions'],
        practice_exercises: ['Create a simple counter', 'Make a toggle button text'],
        interview_questions: ['What are the rules of Hooks?', 'Why does calling setState trigger a re-render?']
    },
    {
        skillId: 'node.js',
        subSkillId: 'node.js-modules',
        topic: 'Node.js Modules',
        definition: 'A module is a discrete program that provides specific functionality, like the "http" or "fs" modules.',
        why_it_is_used: 'To organize code into reusable files and use built-in system capabilities.',
        syntax: 'const fs = require("fs");',
        example_code: `const os = require('os');
console.log(os.platform());`,
        real_world_use_case: 'Importing utilities, database models, or system libraries.',
        common_mistakes: ['Circular dependencies', 'Forgetting to export functions'],
        practice_exercises: ['Create a custom math module', 'Use the fs module to read a file'],
        interview_questions: ['What is the difference between require and import?', 'What is module.exports?']
    },
    {
        skillId: 'mongodb',
        subSkillId: 'collections-&-documents',
        topic: 'Collections & Documents',
        definition: 'MongoDB stores data in documents (JSON-like objects), which are grouped into collections (tables).',
        why_it_is_used: 'To store unstructured or semi-structured data flexibly.',
        syntax: 'db.collection("users").insertOne({ name: "Alice" });',
        example_code: `{
  "_id": ObjectId("507f1f77bcf86cd799439011"),
  "name": "Alice",
  "age": 25
}`,
        real_world_use_case: 'Storing user profiles, product catalogs, or logs.',
        common_mistakes: ['Inconsistent data types', 'Not using indexes'],
        practice_exercises: ['Insert a document into a collection', 'Query for a specific document'],
        interview_questions: ['What is a BSON document?', 'How does MongoDB compare to SQL?']
    }
];


async function seed() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        console.log('Clearing Roadmaps...');
        await Roadmap.deleteMany({});

        console.log('Seeding Roadmaps...');
        for (const data of predefinedSkills) {
            // Create subSkills flat list for the model (needed for completion tracking?)
            // We will create dummy subskills based on the topics to satisfy the schema if needed
            const subSkillsFlat = [];
            let order = 0;
            data.roadmap.forEach(level => {
                level.topics.forEach(topic => {
                    const subS = topic.topic_name.toLowerCase().replace(/\s+/g, '-');
                    subSkillsFlat.push({
                        id: subS,
                        name: topic.topic_name,
                        description: `Learn about ${topic.topic_name}`,
                        order: order++,
                        isUnlocked: order === 1
                    });
                });
            });

            await Roadmap.create({
                skill: data.skill,
                detectedDomain: data.detectedDomain,
                roadmap: data.roadmap,
                subSkills: subSkillsFlat
            });
        }

        console.log('Clearing Learning Guides...');
        await LearningGuide.deleteMany({});

        console.log('Seeding Learning Guides...');
        await LearningGuide.insertMany(learningGuides);

        console.log('Seeding Complete.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
