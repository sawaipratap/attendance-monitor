import { SemesterData } from '../types';

// Complete curriculum data from uploaded images
export const CURRICULUM: Record<number, SemesterData> = {
    1: {
        semester: 1,
        courses: [
            { id: '1-1', title: 'Linux Lab', L: 0, T: 0, P: 4, TC: 2 },
            { id: '1-2', title: 'Programming in C', L: 3, T: 0, P: 0, TC: 3 },
            { id: '1-3', title: 'Programming in C Lab', L: 0, T: 0, P: 4, TC: 2 },
            { id: '1-4', title: 'Problem Solving', L: 2, T: 0, P: 0, TC: 2 },
            { id: '1-5', title: 'Environment Sustainability and Climate Change -I', L: 2, T: 0, P: 0, TC: 2 },
            { id: '1-6', title: 'Living Conversation', L: 2, T: 0, P: 0, TC: 2 },
            { id: '1-7', title: 'Advanced Engineering Mathematics – I', L: 3, T: 1, P: 0, TC: 4 },
            { id: '1-8', title: 'Physics for Computer Engineers', L: 4, T: 0, P: 0, TC: 4 },
            { id: '1-9', title: 'Physics for Computer Engineers Lab', L: 0, T: 0, P: 2, TC: 1 },
        ],
    },
    2: {
        semester: 2,
        courses: [
            { id: '2-1', title: 'Computer Organization and Architecture', L: 3, T: 0, P: 0, TC: 3 },
            { id: '2-2', title: 'Data Structures and Algorithms', L: 4, T: 0, P: 0, TC: 4 },
            { id: '2-3', title: 'Data Structures and Algorithms Lab', L: 0, T: 0, P: 2, TC: 1 },
            { id: '2-4', title: 'Python Programming', L: 2, T: 0, P: 0, TC: 2 },
            { id: '2-5', title: 'Python Programming Lab', L: 0, T: 0, P: 4, TC: 2 },
            { id: '2-6', title: 'Digital Electronics', L: 3, T: 0, P: 0, TC: 3 },
            { id: '2-7', title: 'Critical Thinking and Writing', L: 2, T: 0, P: 0, TC: 2 },
            { id: '2-8', title: 'Environment Sustainability and Climate Change -II', L: 2, T: 0, P: 0, TC: 2 },
            { id: '2-9', title: 'Advanced Engineering Mathematics – II', L: 3, T: 1, P: 0, TC: 4 },
        ],
    },
    3: {
        semester: 3,
        courses: [
            { id: '3-1', title: 'Elements of AIML', L: 2, T: 0, P: 0, TC: 2 },
            { id: '3-2', title: 'Elements of AIML Lab', L: 0, T: 0, P: 2, TC: 1 },
            { id: '3-3', title: 'Database Management Systems', L: 3, T: 0, P: 0, TC: 3 },
            { id: '3-4', title: 'Database Management Systems Lab', L: 0, T: 0, P: 4, TC: 2 },
            { id: '3-5', title: 'Design and Analysis of Algorithms', L: 3, T: 0, P: 0, TC: 3 },
            { id: '3-6', title: 'Design and Analysis of Algorithms Lab', L: 0, T: 0, P: 2, TC: 1 },
            { id: '3-7', title: 'Discrete Mathematical Structures', L: 3, T: 0, P: 0, TC: 3 },
            { id: '3-8', title: 'Operating Systems', L: 3, T: 0, P: 0, TC: 3 },
            { id: '3-9', title: 'Exploratory-1', L: 3, T: 0, P: 0, TC: 3 },
            { id: '3-10', title: 'Design Thinking', L: 1, T: 1, P: 0, TC: 2 },
        ],
    },
    4: {
        semester: 4,
        courses: [
            { id: '4-1', title: 'Data communication and Networks', L: 3, T: 0, P: 0, TC: 3 },
            { id: '4-2', title: 'Data communication and Networks Lab', L: 0, T: 0, P: 2, TC: 1 },
            { id: '4-3', title: 'Object Oriented Programming', L: 3, T: 0, P: 0, TC: 3 },
            { id: '4-4', title: 'Object Oriented Programming Lab', L: 0, T: 0, P: 2, TC: 1 },
            { id: '4-5', title: 'Software Engineering', L: 3, T: 0, P: 0, TC: 3 },
            { id: '4-6', title: 'Exploratory-2', L: 3, T: 0, P: 0, TC: 3 },
            { id: '4-7', title: 'Linear Algebra', L: 3, T: 0, P: 0, TC: 3 },
            { id: '4-8', title: 'PE-1', L: 4, T: 0, P: 0, TC: 4 },
            { id: '4-9', title: 'PE-1 Lab', L: 0, T: 0, P: 2, TC: 1 },
        ],
    },
    5: {
        semester: 5,
        courses: [
            { id: '5-1', title: 'Cryptography and Network Security', L: 3, T: 0, P: 0, TC: 3 },
            { id: '5-2', title: 'Formal Languages and Automata Theory', L: 3, T: 0, P: 0, TC: 3 },
            { id: '5-3', title: 'Object Oriented Analysis & Design', L: 3, T: 0, P: 0, TC: 3 },
            { id: '5-4', title: 'Exploratory-3', L: 3, T: 0, P: 0, TC: 3 },
            { id: '5-5', title: 'Start your Startup', L: 2, T: 0, P: 0, TC: 2 },
            { id: '5-6', title: 'Research Methodology in CS', L: 3, T: 0, P: 0, TC: 3 },
            { id: '5-7', title: 'Probability, Entropy, and MC Simulation', L: 3, T: 0, P: 0, TC: 3 },
            { id: '5-8', title: 'PE-2', L: 4, T: 0, P: 0, TC: 4 },
            { id: '5-9', title: 'PE-2 Lab', L: 0, T: 0, P: 2, TC: 1 },
        ],
    },
    6: {
        semester: 6,
        courses: [
            { id: '6-1', title: 'Exploratory-4', L: 3, T: 0, P: 0, TC: 3 },
            { id: '6-2', title: 'Leadership and Teamwork', L: 2, T: 0, P: 0, TC: 2 },
            { id: '6-3', title: 'Compiler Design', L: 3, T: 0, P: 0, TC: 3 },
            { id: '6-4', title: 'Statistics and Data Analysis', L: 3, T: 0, P: 0, TC: 3 },
            { id: '6-6', title: 'PE-3', L: 4, T: 0, P: 0, TC: 4 },
            { id: '6-7', title: 'PE-3 Lab', L: 0, T: 0, P: 2, TC: 1 },
        ],
    },
    7: {
        semester: 7,
        courses: [
            { id: '7-3', title: 'Exploratory-5', L: 3, T: 0, P: 0, TC: 3 },
            { id: '7-4', title: 'PE-4', L: 4, T: 0, P: 0, TC: 4 },
            { id: '7-5', title: 'PE-4 Lab', L: 0, T: 0, P: 2, TC: 1 },
            { id: '7-6', title: 'PE-5', L: 3, T: 0, P: 0, TC: 3 },
            { id: '7-7', title: 'PE-5 Lab', L: 0, T: 0, P: 2, TC: 1 },
        ],
    },
    8: {
        semester: 8,
        courses: [
            { id: '8-2', title: 'IT Ethical Practices', L: 3, T: 0, P: 0, TC: 3 },
        ],
    },
};

// Helper function to get courses for a semester
export const getCoursesForSemester = (semester: number): SemesterData | undefined => {
    return CURRICULUM[semester];
};

// Helper function to get all semesters
export const getAllSemesters = (): number[] => {
    return Object.keys(CURRICULUM).map(Number).sort((a, b) => a - b);
};
