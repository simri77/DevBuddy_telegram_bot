export const questions = {
    JavaScript: {
        Easy: [
            {
                question: 'Which keyword declares a variable that can be reassigned?',
                options: ['const', 'let', 'static', 'final'],
                answer: 1,
                explanation: 'let declares a block-scoped variable that can be reassigned.',
            },
            {
                question: 'Which method prints a message in the browser console?',
                options: ['console.log()', 'print()', 'echo()', 'display()'],
                answer: 0,
                explanation: 'console.log() writes a message to the browser console.',
            },
        ],
        Medium: [
            {
                question: 'What does Array.map() return?',
                options: ['A new array', 'A number', 'A boolean', 'Nothing'],
                answer: 0,
                explanation: 'map() creates a new array from the results of a callback.',
            },
            {
                question: 'What is the result of typeof null?',
                options: ['null', 'undefined', 'object', 'boolean'],
                answer: 2,
                explanation: 'typeof null returns object due to a historical JavaScript behavior.',
            },
        ],
        Hard: [
            {
                question: 'Which method creates a promise that fulfills when all input promises fulfill?',
                options: ['Promise.race()', 'Promise.all()', 'Promise.any()', 'Promise.reject()'],
                answer: 1,
                explanation: 'Promise.all() fulfills when every input promise fulfills.',
            },
            {
                question: 'What does a closure retain access to?',
                options: ['Only global variables', 'Its lexical environment', 'Only class properties', 'The DOM only'],
                answer: 1,
                explanation: 'A closure retains access to variables from its lexical environment.',
            },
        ],
    },

    Python: {
        Easy: [
            {
                question: 'Which symbol starts a comment in Python?',
                options: ['//', '#', '/*', '--'],
                answer: 1,
                explanation: 'Python uses # to begin a single-line comment.',
            },
            {
                question: 'Which function displays output?',
                options: ['echo()', 'console.log()', 'print()', 'show()'],
                answer: 2,
                explanation: 'print() displays output in Python.',
            },
        ],
        Medium: [
            {
                question: 'Which data structure stores unique elements?',
                options: ['List', 'Tuple', 'Set', 'String'],
                answer: 2,
                explanation: 'A set stores unique elements.',
            },
            {
                question: 'What does len([1, 2, 3]) return?',
                options: ['2', '3', '4', 'None'],
                answer: 1,
                explanation: 'len() returns the number of elements.',
            },
        ],
        Hard: [
            {
                question: 'Which keyword creates a generator function?',
                options: ['return', 'yield', 'async', 'lambda'],
                answer: 1,
                explanation: 'yield produces values from a generator function.',
            },
            {
                question: 'What is the purpose of __init__?',
                options: ['Destroy an object', 'Initialize an object', 'Import a module', 'Create a loop'],
                answer: 1,
                explanation: '__init__ initializes a newly created class instance.',
            },
        ],
    },

    Java: {
        Easy: [
            {
                question: 'Which keyword defines a class in Java?',
                options: ['function', 'class', 'struct', 'object'],
                answer: 1,
                explanation: 'The class keyword declares a Java class.',
            },
            {
                question: 'Which method is the usual Java application entry point?',
                options: ['start()', 'run()', 'main()', 'init()'],
                answer: 2,
                explanation: 'The main method is the standard application entry point.',
            },
        ],
        Medium: [
            {
                question: 'Which collection does not allow duplicate elements?',
                options: ['ArrayList', 'LinkedList', 'HashSet', 'Vector'],
                answer: 2,
                explanation: 'HashSet stores unique elements.',
            },
            {
                question: 'Which keyword prevents a class from being extended?',
                options: ['static', 'final', 'private', 'abstract'],
                answer: 1,
                explanation: 'A final class cannot be subclassed.',
            },
        ],
        Hard: [
            {
                question: 'Which interface represents a task that returns a result?',
                options: ['Runnable', 'Callable', 'Serializable', 'Comparable'],
                answer: 1,
                explanation: 'Callable can return a result and throw checked exceptions.',
            },
            {
                question: 'Which keyword makes a variable visible across threads with visibility guarantees?',
                options: ['transient', 'volatile', 'native', 'synchronized'],
                answer: 1,
                explanation: 'volatile ensures visibility of writes to that variable across threads.',
            },
        ],
    },
};
