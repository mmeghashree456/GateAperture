export type Subject = {
  id: string
  name: string
  shortName: string
  code: string
  color: string
}

export const subjects: Subject[] = [
  { id: 'math', name: 'Engineering Mathematics', shortName: 'Engineering Maths', code: 'EM', color: 'violet' },
  { id: 'digital', name: 'Digital Logic', shortName: 'Digital Logic', code: 'DL', color: 'blue' },
  { id: 'coa', name: 'Computer Organization and Architecture', shortName: 'Computer Architecture', code: 'CA', color: 'cyan' },
  { id: 'programming', name: 'Programming and Data Structures', shortName: 'Programming & DS', code: 'DS', color: 'teal' },
  { id: 'algorithms', name: 'Algorithms', shortName: 'Algorithms', code: 'AL', color: 'indigo' },
  { id: 'toc', name: 'Theory of Computation', shortName: 'Theory of Computation', code: 'TC', color: 'rose' },
  { id: 'compiler', name: 'Compiler Design', shortName: 'Compiler Design', code: 'CD', color: 'orange' },
  { id: 'os', name: 'Operating Systems', shortName: 'Operating Systems', code: 'OS', color: 'green' },
  { id: 'databases', name: 'Databases', shortName: 'Databases', code: 'DB', color: 'violet' },
  { id: 'networks', name: 'Computer Networks', shortName: 'Computer Networks', code: 'CN', color: 'blue' },
  { id: 'aptitude', name: 'General Aptitude', shortName: 'General Aptitude', code: 'GA', color: 'orange' },
]

type TopicEntry = [id: string, title: string, coverage: string[], high?: true]

const sections: Record<string, TopicEntry[]> = {
  math: [
    ['logic', 'Propositional and predicate logic', ['Propositional logic and truth tables', 'First-order logic, predicates and quantifiers'], true],
    ['sets', 'Sets, relations and functions', ['Set operations', 'Relations and their properties', 'Functions and mappings', 'Partial orders and lattices']],
    ['algebraic-structures', 'Monoids and groups', ['Binary operations, identity and associativity', 'Inverses and group properties']],
    ['graph-theory', 'Graph theory', ['Connectivity of graphs', 'Matching and graph colouring']],
    ['combinatorics', 'Combinatorics', ['Counting methods', 'Recurrences', 'Generating functions']],
    ['linear-algebra', 'Linear algebra', ['Matrices and determinants', 'Systems of linear equations', 'Eigenvalues and eigenvectors', 'LU factorization']],
    ['calculus', 'Calculus', ['Limits and continuity', 'Differentiability and the mean value theorem', 'Maxima and minima', 'Integration']],
    ['probability', 'Probability and statistics', ['Conditional probability and Bayes’ rule', 'Random variables', 'Uniform, normal, exponential, Poisson and binomial distributions', 'Mean, median, mode and standard deviation'], true],
  ],
  digital: [
    ['boolean', 'Boolean algebra and simplification', ['Boolean identities and algebraic simplification', 'Karnaugh maps and tabular minimization'], true],
    ['combinational', 'Combinational circuits', ['Design circuits whose output depends on current inputs', 'Practice with adders, multiplexers and decoders']],
    ['sequential', 'Sequential circuits', ['Design circuits whose output depends on stored state', 'Practice with flip-flops, counters and registers']],
    ['number-representation', 'Number representation and arithmetic', ['Fixed-point and floating-point formats', 'Arithmetic and representation limits']],
  ],
  coa: [
    ['instructions', 'Instruction sets and addressing', ['Instruction formats and operations', 'Addressing modes and effective addresses']],
    ['alu', 'Arithmetic logic unit design', ['Arithmetic and logic operations', 'Datapath design for an ALU']],
    ['control-unit', 'Control unit design', ['Hardwired control', 'Microprogrammed control and control signals']],
    ['cache', 'Memory hierarchy and cache', ['Memory interfacing and access performance', 'Direct, associative and set-associative cache mapping'], true],
    ['io-interface', 'I/O interfaces', ['Interrupt-based I/O', 'Direct memory access (DMA)']],
    ['pipelining', 'Instruction pipelining', ['Pipeline stages and performance', 'Structural, data and control hazards']],
  ],
  programming: [
    ['c-programming', 'C programming', ['Expressions and control flow', 'Functions and scope', 'Pointers, arrays and structures'], true],
    ['recursion', 'Recursion', ['Base and recursive cases', 'Tracing calls and returns']],
    ['linear-structures', 'Arrays, stacks, queues and lists', ['Array indexing and updates', 'Stack and queue operations', 'Singly and doubly linked lists']],
    ['trees', 'Trees and binary search trees', ['Tree representation and traversals', 'Binary search tree operations']],
    ['heaps', 'Binary heaps', ['Min-heap and max-heap invariants', 'Insertion, removal and heap construction']],
    ['graph-storage', 'Graph representation', ['Adjacency matrices and adjacency lists', 'Representation trade-offs']],
  ],
  algorithms: [
    ['complexity', 'Asymptotic complexity', ['Worst-case time and auxiliary space', 'Growth rates and asymptotic bounds'], true],
    ['search-sort', 'Searching and sorting', ['Linear and binary search', 'Sorting methods and complexity trade-offs']],
    ['hashing', 'Hashing', ['Hash functions and collisions', 'Chaining and open addressing']],
    ['design-techniques', 'Algorithm design techniques', ['Divide and conquer', 'Greedy choices', 'Dynamic programming and subproblems']],
    ['graph-traversal', 'Graph traversal', ['Breadth-first and depth-first traversal', 'Traversal trees and reachability']],
    ['graph-optimization', 'Spanning trees and shortest paths', ['Minimum spanning trees', 'Single-source and all-pairs shortest paths']],
  ],
  toc: [
    ['finite-automata', 'Regular expressions and finite automata', ['Deterministic and nondeterministic automata', 'Conversions between automata and regular expressions'], true],
    ['cfg-pda', 'Context-free grammars and pushdown automata', ['Derivations and parse trees', 'Pushdown automata and stack behavior']],
    ['language-properties', 'Language properties and pumping lemmas', ['Regular and context-free families', 'Closure and the pumping lemma for each family']],
    ['decidability', 'Turing machines and undecidability', ['Turing-machine models and computation', 'Decidable and undecidable problems']],
  ],
  compiler: [
    ['lexical', 'Lexical analysis', ['Tokens, lexemes and patterns', 'Scanning source code']],
    ['parsing', 'Parsing', ['Top-down and bottom-up parsing', 'Grammar transformations and parse tables'], true],
    ['sdt', 'Syntax-directed translation', ['Attributes and semantic rules', 'Attribute evaluation order']],
    ['runtime', 'Runtime environments', ['Activation records and storage organization', 'Procedure calls and parameter access']],
    ['ir', 'Intermediate code generation', ['Intermediate representations such as three-address code', 'Translation of expressions and control flow']],
    ['optimization', 'Local optimization and data flow', ['Local optimization within basic blocks', 'Constant propagation and liveness analysis', 'Eliminating common subexpressions']],
  ],
  os: [
    ['processes', 'System calls, processes and threads', ['User and kernel boundaries', 'Process and thread models', 'Inter-process communication'], true],
    ['synchronization', 'Concurrency and synchronization', ['Race conditions and critical sections', 'Locks, semaphores and synchronization problems']],
    ['deadlock', 'Deadlock', ['Necessary conditions', 'Prevention, avoidance, detection and recovery']],
    ['scheduling', 'CPU and I/O scheduling', ['CPU scheduling policies and performance metrics', 'I/O request scheduling']],
    ['memory', 'Memory and virtual memory', ['Address translation and paging', 'Page replacement and faults']],
    ['filesystems', 'File systems', ['File allocation and directories', 'Free-space management']],
  ],
  databases: [
    ['er-model', 'Entity–relationship model', ['Entities, relationships and attributes', 'Cardinality, participation and mapping to tables']],
    ['relational', 'Relational model and query languages', ['Relational algebra operators', 'Tuple relational calculus', 'SQL queries, joins and aggregation'], true],
    ['normalization', 'Integrity constraints and normal forms', ['Keys and integrity constraints', 'Functional dependencies and normalization', 'Lossless decomposition and dependency preservation'], true],
    ['indexing', 'File organization and indexing', ['Storage layout and file organization', 'Index structures including B-trees and B+ trees']],
    ['transactions', 'Transactions and concurrency control', ['Transaction properties and schedules', 'Serializability and concurrency control techniques']],
  ],
  networks: [
    ['layering', 'Layering and switching', ['Responsibilities of network layers', 'Circuit, packet and virtual-circuit switching', 'Delay, throughput and performance metrics']],
    ['data-link', 'Data link layer', ['Error detection techniques', 'Medium access control and Ethernet']],
    ['routing', 'Routing algorithms', ['Distance-vector routing', 'Link-state routing']],
    ['ipv4', 'IPv4 addressing and fragmentation', ['CIDR, prefixes and subnetting', 'IP fragmentation', 'Network address translation'], true],
    ['tcp', 'TCP and sockets', ['TCP flow control', 'TCP congestion control', 'Socket API basics']],
    ['application', 'DNS and HTTP', ['Domain name resolution', 'HTTP requests, responses and connections']],
  ],
  aptitude: [
    ['verbal', 'Verbal aptitude', ['Grammar, agreement and parts of speech', 'Vocabulary and idioms in context', 'Reading comprehension and narrative order']],
    ['quantitative', 'Quantitative aptitude', ['Reading charts, plots, maps and tables', 'Ratios, percentages, powers and logarithms', 'Counting, series, geometry and mensuration', 'Basic probability and statistics'], true],
    ['analytical', 'Analytical aptitude', ['Deduction and induction', 'Analogies, numerical relationships and reasoning']],
    ['spatial', 'Spatial aptitude', ['Translation, rotation, scaling and reflection', 'Assembling shapes', 'Paper folding, cutting and patterns in two and three dimensions']],
  ],
}

export type Topic = {
  id: string
  title: string
  coverage: string[]
  subject: Subject
  high: boolean
}

export const topics: Topic[] = subjects.flatMap(subject =>
  sections[subject.id].map(([id, title, coverage, high]) => ({
    id, title, coverage, subject, high: high === true,
  })),
)

const syllabusBase = 'https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/'
export const references = [
  { name: 'Computer Science & IT', url: syllabusBase + 'CS_GATE2027_Syllabus.pdf' },
  { name: 'General Aptitude', url: syllabusBase + 'GA_GATE2027_Syllabus.pdf' },
]
