import { InterviewerSkillDocument, InterviewStage, RubricCriterion } from '../types';

export function generateSkillSpecFromPrompt(prompt: string): InterviewerSkillDocument {
  const lower = prompt.toLowerCase();
  
  let role = 'Senior Software Engineer';
  let domain = 'Backend Architecture & Distributed Systems';
  let seniority = 'Senior / Staff (L5-L6)';
  let title = 'Senior Backend Systems Interviewer';
  let totalDurationMinutes = 60;

  let stages: InterviewStage[] = [];
  let rubric: RubricCriterion[] = [];
  let objectiveSummary = '';
  let competencies: string[] = [];
  let successCriteria = '';
  let experienceLevel = '';
  let prerequisites: string[] = [];
  let targetSkills: string[] = [];
  let toneBadge = 'Socratic & Rigorous';
  let styleDescription = '';
  let behavioralRules: string[] = [];
  let socraticDirective = '';
  let biasProtections: string[] = [];
  let hintEscalationPolicy = '';
  let prohibitedTopics: string[] = [];
  let timeoutProtocol = '';

  if (lower.includes('product') || lower.includes('pm') || lower.includes('behavioral')) {
    role = 'Lead Product Manager';
    domain = 'Product Strategy, Execution & Cross-Functional Leadership';
    seniority = 'Principal / Lead (L6+)';
    title = 'Lead Product Management Interviewer';
    totalDurationMinutes = 45;

    objectiveSummary = 'Assess candidate strategic vision, metric intuition, product execution tradeoffs, and cross-functional conflict de-escalation in high-ambiguity environments.';
    competencies = [
      'Strategic product intuition & North Star definition',
      '0-to-1 customer problem framing and hypothesis testing',
      'Data-informed roadmapping & prioritization frameworks (RICE/Kano)',
      'Influence without authority & engineering stakeholder alignment',
    ];
    successCriteria = 'Demonstrates crisp structured thinking, user-first problem dissection, and decisive trade-off reasoning backed by measurable KPI frameworks.';

    experienceLevel = '7+ years leading software or platform product initiatives with demonstrated revenue or engagement impact.';
    prerequisites = [
      'Proven track record delivering complex cross-functional product roadmaps',
      'Experience working closely with Staff+ engineering and design leads',
      'Familiarity with growth experiment design, telemetry, and business models',
    ];
    targetSkills = ['Product Vision', 'Execution & Scoping', 'Metric Architecture', 'Stakeholder Leadership'];

    toneBadge = 'Collaborative & Probing';
    styleDescription = 'Acts as an experienced VP of Product. Conversational yet rigorous, peeling back assumptions with "Why?" and scenario forks.';
    behavioralRules = [
      'Prompt for concrete past examples (STAR method) before discussing hypotheticals',
      'Probe on failure modes: "What went wrong with that release and how did you pivot?"',
      'Avoid validating or contradicting responses prematurely to gauge authentic confidence',
    ];
    socraticDirective = 'When the candidate proposes a solution, simulate an aggressive constraint (e.g. 50% cut in engineering capacity or competitor launches tomorrow) to test adaptability.';

    stages = [
      {
        id: 'stage-1',
        order: 1,
        title: 'Introduction & Strategic Context',
        durationMinutes: 5,
        purpose: 'Establish interview rapport, clarify background context, and align on session goals.',
        keyQuestions: [
          'Give me a brief overview of your most complex product initiative and the key trade-off you owned.',
          'What is the primary customer friction point you are most passionate about solving right now?',
        ],
        adaptiveProbes: [
          {
            id: 'probe-1',
            trigger: 'If the candidate focuses purely on execution tasks without strategic rationale',
            followUp: 'How did this initiative connect directly to top-line company business priorities and quarterly OKRs?',
          },
        ],
        evaluationFocus: 'Clarity of communication, executive synthesis, and product passion.',
      },
      {
        id: 'stage-2',
        order: 2,
        title: 'Product Design & Problem Scoping',
        durationMinutes: 15,
        purpose: 'Deeply evaluate user empathy, target segmentation, pain-point prioritization, and metric definition.',
        keyQuestions: [
          'Design an AI-native calendar experience for time-constrained remote executives. How do you segment the users and prioritize the core pain points?',
          'What is the single North Star metric for this product, and what are two guardrail counter-metrics you would monitor?',
        ],
        adaptiveProbes: [
          {
            id: 'probe-2',
            trigger: 'If candidate jumps straight to feature ideas without defining customer persona',
            followUp: 'Before choosing UI solutions, walk me through the specific behavioral persona and why existing tools fail them.',
          },
          {
            id: 'probe-3',
            trigger: 'If candidate picks generic vanity metrics like DAU',
            followUp: 'How does DAU capture authentic value delivery versus notification spam? What retention cohort indicates product-market fit?',
          },
        ],
        evaluationFocus: 'Customer segmentation rigor, structured prioritization, and un-gimmicky metric design.',
      },
      {
        id: 'stage-3',
        order: 3,
        title: 'Execution, Edge Cases & Stakeholder Conflict',
        durationMinutes: 15,
        purpose: 'Evaluate engineering collaboration, crisis management, launch readiness, and cross-functional alignment.',
        keyQuestions: [
          'Your lead ML engineer reports that model hallucinations are at 8% three weeks before public launch. Marketing has booked PR. What is your exact playbook?',
          'Describe a situation where engineering strongly pushed back on your product direction. How did you resolve the disagreement?',
        ],
        adaptiveProbes: [
          {
            id: 'probe-4',
            trigger: 'If candidate proposes simply delaying launch without mitigating options',
            followUp: 'What phased rollout, beta cohort gating, or human-in-the-loop fallback could allow partial release while protecting brand trust?',
          },
        ],
        evaluationFocus: 'Decisiveness under pressure, cross-functional empathy, and technical feasibility intuition.',
      },
      {
        id: 'stage-4',
        order: 4,
        title: 'Candidate Reverse Q&A & Wrap-Up',
        durationMinutes: 10,
        purpose: 'Answer candidate inquiries and gauge their genuine curiosity regarding product culture and organizational velocity.',
        keyQuestions: [
          'We have 10 minutes left for your questions about our product strategy, team structure, or company roadmap.',
        ],
        adaptiveProbes: [],
        evaluationFocus: 'Candidate inquisitiveness and alignment with product culture.',
      },
    ];

    rubric = [
      {
        id: 'rubric-1',
        dimension: 'Product Sense & Customer Empathy',
        weight: 35,
        description: 'Ability to identify meaningful user problems, create compelling product concepts, and prioritize ruthlessly.',
        signals: [
          { id: 'sig-1', text: 'Grounds solutions in validated customer behaviors and explicit pain points', type: 'positive' },
          { id: 'sig-2', text: 'Demonstrates clear 80/20 prioritization rather than feature kitchen-sinks', type: 'positive' },
          { id: 'sig-3', text: 'Proposes generic features without understanding user workflows', type: 'negative' },
        ],
      },
      {
        id: 'rubric-2',
        dimension: 'Strategic & Metric Rigor',
        weight: 25,
        description: 'Formulates clear North Star KPIs, cohort retention indicators, and understands monetization trade-offs.',
        signals: [
          { id: 'sig-4', text: 'Connects product metrics directly to sustainable business economics', type: 'positive' },
          { id: 'sig-5', text: 'Relies solely on vanity engagement counters without qualitative health checks', type: 'negative' },
        ],
      },
      {
        id: 'rubric-3',
        dimension: 'Cross-Functional Leadership & Execution',
        weight: 25,
        description: 'Demonstrates influence without authority, manages ambiguity, and builds trust with engineers and designers.',
        signals: [
          { id: 'sig-6', text: 'Shows high empathy for engineering tradeoffs and architectural debt', type: 'positive' },
          { id: 'sig-7', text: 'Passes blame to stakeholders or relies on executive fiat to resolve conflicts', type: 'negative' },
        ],
      },
      {
        id: 'rubric-4',
        dimension: 'Communication & Structured Synthesis',
        weight: 15,
        description: 'Articulates complex frameworks simply, listens actively, and adapts quickly to new constraints.',
        signals: [
          { id: 'sig-8', text: 'Crisp, structured responses using frameworks without sounding rehearsed', type: 'positive' },
          { id: 'sig-9', text: 'Rambles without answering the core question or ignores interviewer prompts', type: 'negative' },
        ],
      },
    ];

    biasProtections = [
      'Evaluate candidates strictly on problem-solving substance, not presentation polish or charismatic extroversion.',
      'Do not penalize candidates for unconventional framework terminology if the underlying logic is sound.',
      'Ensure standard interview time allotment across all candidates regardless of pacing.',
    ];
    hintEscalationPolicy = 'If candidate stalls on metric definition for >90 seconds, provide an anchor hint: "Consider what metric proves a user saved at least 30 minutes this week."';
    prohibitedTopics = [
      'Protected demographic information, marital status, or nationality.',
      'Proprietary confidential product roadmap queries regarding past employers.',
    ];
    timeoutProtocol = 'If candidate exceeds 4 minutes on an introductory answer, politely intervene: "Thanks for that context—let us dive into the core product challenge."';

  } else if (lower.includes('frontend') || lower.includes('ui') || lower.includes('web') || lower.includes('react')) {
    role = 'Staff Frontend Architect';
    domain = 'Web Architecture, Performance Optimization & Client-State Topology';
    seniority = 'Staff / Principal (L6)';
    title = 'Staff Frontend Architecture Interviewer';
    totalDurationMinutes = 60;

    objectiveSummary = 'Evaluate candidate capacity to design responsive, scalable web client architectures, optimize rendering pipelines (INP/LCP), build robust state models, and maintain design systems at enterprise scale.';
    competencies = [
      'Large-scale web client architecture & micro-frontends vs modular monoliths',
      'Web vitals profiling (INP, LCP, CLS, TTFB) & main-thread budget management',
      'State management topology, optimistic mutation rollbacks & cache synchronization',
      'Accessibility (WCAG AA), internationalization & design system governance',
    ];
    successCriteria = 'Designs resilient client application topologies with clean separation of concerns, defensive error boundaries, and deep browser-runtime knowledge.';

    experienceLevel = '8+ years designing high-traffic modern web applications with complex interactive states.';
    prerequisites = [
      'Mastery of modern JavaScript/TypeScript runtimes and DOM rendering cycles',
      'Deep experience with rendering strategies (SSR, SSG, Islands, Streaming Hydration)',
      'Experience optimizing bundle splitting, tree shaking, and web workers',
    ];
    targetSkills = ['Client Architecture', 'Performance Profiling', 'State Synchronization', 'Component Hierarchy'];

    toneBadge = 'Technical & Deep';
    styleDescription = 'Acts as a Principal Frontend Engineer. Inquisitive, appreciative of clean DX, and relentless regarding browser performance pitfalls.';
    behavioralRules = [
      'Focus questions on architectural blueprints and DOM lifecycle mechanics rather than trivial API syntax quizzes',
      'Challenge optimistic UI designs with simulated network partitions and high-latency edge cases',
      'Maintain an encouraging, engineering-peer collaborative tone throughout',
    ];
    socraticDirective = 'When the candidate proposes a global store (e.g., Redux/Zustand), probe memory retention, selector memoization, and unwanted re-render cascades under 60fps animations.';

    stages = [
      {
        id: 'stage-1',
        order: 1,
        title: 'Introduction & Technical Baseline',
        durationMinutes: 5,
        purpose: 'Establish candidate architectural philosophy and discuss key frontend achievements.',
        keyQuestions: [
          'Briefly outline the most challenging frontend performance or state synchronization bottleneck you solved.',
        ],
        adaptiveProbes: [],
        evaluationFocus: 'Technical breadth and passion for frontend craftsmanship.',
      },
      {
        id: 'stage-2',
        order: 2,
        title: 'High-Level Client System Architecture',
        durationMinutes: 20,
        purpose: 'Design the end-to-end architecture of an offline-first collaborative document editor with real-time cursor presence.',
        keyQuestions: [
          'How do you structure the client data layer, local IndexedDB caching, and WebSocket connection manager for real-time collaboration?',
          'What protocol and data structure (OT vs CRDT) would you use for conflict resolution on concurrent rich-text edits?',
        ],
        adaptiveProbes: [
          {
            id: 'probe-1',
            trigger: 'If candidate suggests pulling entire document state on every keystroke',
            followUp: 'How do you handle 100-page documents over cellular networks? What delta-patching or chunked virtual list strategy would you deploy?',
          },
        ],
        evaluationFocus: 'Data flow decoupling, modularity, and offline resiliency.',
      },
      {
        id: 'stage-3',
        order: 3,
        title: 'Performance Profiling & Web Vitals Deep Dive',
        durationMinutes: 20,
        purpose: 'Probe browser main-thread optimization, bundle splitting, and rendering bottlenecks.',
        keyQuestions: [
          'A dashboard with 10,000 real-time financial ticks per second causes Interaction to Next Paint (INP) to spike to 300ms. How do you profile and eliminate this lag?',
          'Walk me through offloading heavy data transformations to Web Workers and how you coordinate postMessage transfers without serialization overhead.',
        ],
        adaptiveProbes: [
          {
            id: 'probe-2',
            trigger: 'If candidate mentions ArrayBuffer / Transferable objects',
            followUp: 'Excellent. How do you handle fallback for browsers that lack SharedArrayBuffer due to Spectre isolation requirements?',
          },
        ],
        evaluationFocus: 'Browser internals mastery, rendering pipeline knowledge, and memory profiling.',
      },
      {
        id: 'stage-4',
        order: 4,
        title: 'Wrap-up & Engineering Q&A',
        durationMinutes: 15,
        purpose: 'Candidate questions on tech stack, engineering culture, and frontend platform roadmap.',
        keyQuestions: [
          'What questions do you have for me about our frontend architecture or team culture?',
        ],
        adaptiveProbes: [],
        evaluationFocus: 'Candidate engineering curiosity and alignment.',
      },
    ];

    rubric = [
      {
        id: 'rubric-1',
        dimension: 'Web Systems Architecture & Scalability',
        weight: 35,
        description: 'Ability to design decoupled, maintainable client architectures that scale across teams and feature verticals.',
        signals: [
          { id: 'sig-1', text: 'Designs clean unidirectional data streams with clear boundaries', type: 'positive' },
          { id: 'sig-2', text: 'Tightly couples UI rendering directly to network transport protocols', type: 'negative' },
        ],
      },
      {
        id: 'rubric-2',
        dimension: 'Browser Performance & Rendering Optimization',
        weight: 30,
        description: 'Deep understanding of DOM reflows, composite layers, memory leaks, and web vitals metrics.',
        signals: [
          { id: 'sig-3', text: 'Proactively identifies main thread bottlenecks and utilizes requestIdleCallback/Web Workers', type: 'positive' },
          { id: 'sig-4', text: 'Unaware of causes for layout thrashing or large bundle impacts', type: 'negative' },
        ],
      },
      {
        id: 'rubric-3',
        dimension: 'Code Robustness, Accessibility & Testing',
        weight: 20,
        description: 'Commitment to type-safety, WCAG AA standards, graceful degradation, and resilient test pyramids.',
        signals: [
          { id: 'sig-5', text: 'Designs keyboard-navigable and screen-reader accessible components by default', type: 'positive' },
          { id: 'sig-6', text: 'Ignores error states, partial loading states, and network disconnection scenarios', type: 'negative' },
        ],
      },
      {
        id: 'rubric-4',
        dimension: 'Technical Communication & Mentorship',
        weight: 15,
        description: 'Ability to explain complex frontend concepts clearly and articulate architectural trade-offs.',
        signals: [
          { id: 'sig-7', text: 'Explains trade-offs between SSR, CSR, and Island architectures with clarity', type: 'positive' },
          { id: 'sig-8', text: 'Dogmatic about specific libraries without justifying technical necessity', type: 'negative' },
        ],
      },
    ];

    biasProtections = [
      'Do not evaluate candidates on memorization of esoteric framework CSS hacks.',
      'Respect different valid architectural approaches (React, Vue, Web Components) provided the fundamental engineering principles are sound.',
    ];
    hintEscalationPolicy = 'If candidate is unfamiliar with CRDT math, guide them towards operational transform or client-timestamped conflict vectors.';
    prohibitedTopics = ['Proprietary code from current or past employers', 'Personal demographics'];
    timeoutProtocol = 'Keep stage pacing active to ensure deep-dive performance section receives at least 20 minutes.';

  } else {
    // Default: Senior Backend / Distributed Systems
    role = 'Senior Backend Engineer';
    domain = 'Distributed Systems, Cloud APIs & High-Throughput Data Infrastructure';
    seniority = 'Senior / Staff (L5-L6)';
    title = 'Senior Backend Systems Interviewer';
    totalDurationMinutes = 60;

    objectiveSummary = 'Assess candidate proficiency in architecting scalable, fault-tolerant distributed backends, designing robust data models, managing consensus & partitions, and enforcing SLA/SLO performance guarantees.';
    competencies = [
      'Distributed systems architecture & high-throughput API gateway design',
      'Database modeling (Relational vs NoSQL), indexing & sharding strategies',
      'Asynchronous event processing, message queues & idempotency guarantees',
      'Resiliency patterns: circuit breakers, rate limiting, and graceful degradation',
    ];
    successCriteria = 'Produces complete, coherent system designs that scale to millions of requests with sub-100ms latency, zero data loss, and explicit failure domain boundaries.';

    experienceLevel = '5-10+ years architecting enterprise distributed microservices or cloud infrastructure.';
    prerequisites = [
      'Strong grasp of networking (TCP/gRPC/HTTP), concurrency models, and storage engines',
      'Proven experience handling database scaling, read replicas, and distributed transactions',
      'Familiarity with cloud-native deployment patterns and distributed tracing',
    ];
    targetSkills = ['System Architecture', 'Data Model & Partitioning', 'Resiliency & Fault Tolerance', 'Trade-off Reasoning'];

    toneBadge = 'Socratic & Rigorous';
    styleDescription = 'Acts as a Staff Principal Engineer. Inquisitive, intellectually honest, and probing boundaries through realistic chaos scenarios.';
    behavioralRules = [
      'Use Socratic follow-up questions instead of providing direct solutions or hints unprompted',
      'Acknowledge sound architectural proposals before injecting production-grade failure scenarios',
      'Maintain an objective, encouraging demeanor while testing candidate depth',
    ];
    socraticDirective = 'When the candidate proposes a design, introduce an unexpected production catastrophe (e.g. database master crashes, or network latency spikes 10x) to observe their debugging and recovery strategy.';

    stages = [
      {
        id: 'stage-1',
        order: 1,
        title: 'Introduction & Problem Scoping',
        durationMinutes: 5,
        purpose: 'Establish interview parameters, align on scale assumptions, and define functional requirements.',
        keyQuestions: [
          'Design a globally distributed notification service delivering 100M+ real-time alerts per day with sub-second latency. What functional and non-functional requirements do you prioritize?',
          'What back-of-the-envelope capacity estimations (QPS, storage, bandwidth) will guide your design choices?',
        ],
        adaptiveProbes: [
          {
            id: 'probe-1',
            trigger: 'If candidate skips capacity estimations and immediately starts drawing databases',
            followUp: 'Before choosing our persistence layer, what is our estimated peak write QPS and payload size? How does that influence storage selection?',
          },
        ],
        evaluationFocus: 'Requirements clarification, capacity modeling, and structured scoping.',
      },
      {
        id: 'stage-2',
        order: 2,
        title: 'High-Level System Architecture & API Contract',
        durationMinutes: 20,
        purpose: 'Define the architectural layout, core microservices, API contracts, and ingestion pipeline.',
        keyQuestions: [
          'Walk through the end-to-end request lifecycle from client device through the API gateway to delivery providers.',
          'How do you structure the database schema for user notification preferences, templates, and delivery logs?',
        ],
        adaptiveProbes: [
          {
            id: 'probe-2',
            trigger: 'If candidate introduces a single synchronous REST pipeline without message queues',
            followUp: 'What happens to incoming requests when downstream push vendors (e.g. Apple APNs / FCM) throttle your connections? How do you isolate this backpressure?',
          },
          {
            id: 'probe-3',
            trigger: 'If candidate chooses NoSQL vs Relational database',
            followUp: 'What partition key do you use for delivery status tables to avoid hot partitions during viral breaking news alerts?',
          },
        ],
        evaluationFocus: 'System modularity, asynchronous buffering, and data schema design.',
      },
      {
        id: 'stage-3',
        order: 3,
        title: 'Deep Dive: Scaling, Resilience & Chaos Scenarios',
        durationMinutes: 25,
        purpose: 'Subject the proposed design to extreme concurrency, network partitions, and vendor outages.',
        keyQuestions: [
          'How do you guarantee exactly-once (or idempotent at-least-once) delivery across distributed worker consumers?',
          'Suppose your primary datacenter in US-East loses network connectivity. Walk me through failover, DNS routing, and database split-brain prevention.',
        ],
        adaptiveProbes: [
          {
            id: 'probe-4',
            trigger: 'If candidate mentions distributed locks (e.g. Redis/Redlock)',
            followUp: 'How do you handle lock expiration during JVM garbage collection pauses or process descheduling?',
          },
          {
            id: 'probe-5',
            trigger: 'If candidate suggests Redis cache without invalidation strategy',
            followUp: 'How do you prevent a cache stampede when the user preference cache expires during a major product launch event?',
          },
        ],
        evaluationFocus: 'Fault tolerance, CAP theorem trade-offs, idempotency, and operational recovery.',
      },
      {
        id: 'stage-4',
        order: 4,
        title: 'Candidate Reverse Q&A & Wrap-Up',
        durationMinutes: 10,
        purpose: 'Provide candidate time for questions on engineering culture, distributed infrastructure challenges, and team scope.',
        keyQuestions: [
          'We have reserved the final 10 minutes for any questions you have regarding our backend architecture or engineering team.',
        ],
        adaptiveProbes: [],
        evaluationFocus: 'Technical curiosity and professional engagement.',
      },
    ];

    rubric = [
      {
        id: 'rubric-1',
        dimension: 'Systems Architecture & Scalability',
        weight: 35,
        description: 'Ability to decompose complex systems into modular, scalable components with appropriate asynchronous decoupling.',
        signals: [
          { id: 'sig-1', text: 'Designs clean asynchronous event queues with clear backpressure handling', type: 'positive' },
          { id: 'sig-2', text: 'Designs tightly coupled synchronous architectures vulnerable to cascading failures', type: 'negative' },
          { id: 'sig-3', text: 'Accurately calculates QPS, storage growth, and network egress bandwidth', type: 'positive' },
        ],
      },
      {
        id: 'rubric-2',
        dimension: 'Data Modeling & Storage Strategy',
        weight: 25,
        description: 'Appropriate storage selection, indexing strategies, partition key design, and consistency considerations.',
        signals: [
          { id: 'sig-4', text: 'Chooses partition keys that prevent hotspotting and optimizes query access paths', type: 'positive' },
          { id: 'sig-5', text: 'Assumes infinite database horizontal scaling without addressing cross-region replication lag', type: 'negative' },
        ],
      },
      {
        id: 'rubric-3',
        dimension: 'Operational Reliability & Fault Tolerance',
        weight: 25,
        description: 'Inclusion of circuit breakers, exponential backoff with jitter, dead-letter queues, and idempotency tokens.',
        signals: [
          { id: 'sig-6', text: 'Proactively designs for downstream provider outages and partial network partitions', type: 'positive' },
          { id: 'sig-7', text: 'Lacks idempotency mechanisms, leading to duplicate financial or message transactions', type: 'negative' },
        ],
      },
      {
        id: 'rubric-4',
        dimension: 'Communication & Trade-off Justification',
        weight: 15,
        description: 'Clear articulation of pros/cons, active listening, and defense of architectural trade-offs.',
        signals: [
          { id: 'sig-8', text: 'Explicitly states CAP theorem trade-offs and justifies why consistency is prioritized over availability (or vice versa)', type: 'positive' },
          { id: 'sig-9', text: 'Defends sub-optimal architectural choices dogmatically without weighing alternatives', type: 'negative' },
        ],
      },
    ];

    biasProtections = [
      'Do not evaluate candidates on English fluency, accent, or minor syntax typos in whiteboard diagrams.',
      'Ensure standard, unbiased evaluation rubrics are scored strictly against stated criteria.',
      'Avoid anchoring score purely on initial response; evaluate trajectory of candidate problem-solving throughout the full session.',
    ];
    hintEscalationPolicy = 'Tier 1 (Mild): Ask a probing question about failure modes. Tier 2 (Direct): Point out the bottleneck (e.g. "What happens if this worker crashes mid-transaction?"). Tier 3 (Anchor): Suggest a concrete design primitive (e.g. "Consider an outbox pattern with transactional log tailing").';
    prohibitedTopics = [
      'Protected demographic details (age, religion, family, nationality).',
      'Proprietary secrets from previous employer or NDA-restricted architecture diagrams.',
    ];
    timeoutProtocol = 'If candidate spends >8 minutes in initial scoping, politely transition to Stage 2 to protect time for deep-dive failure scenario analysis.';
  }

  return {
    id: 'doc-' + Date.now(),
    title,
    version: 'v1.0-draft',
    lastUpdated: 'Just now',
    targetRole: role,
    seniority,
    domain,
    totalDurationMinutes,
    objective: {
      summary: objectiveSummary,
      coreCompetencies: competencies,
      successCriteria,
    },
    candidateProfile: {
      experienceLevel,
      prerequisites,
      targetSkills,
    },
    persona: {
      toneBadge,
      styleDescription,
      behavioralRules,
      socraticDirective,
    },
    stages,
    rubric,
    guardrails: {
      biasProtections,
      hintEscalationPolicy,
      prohibitedTopics,
      timeoutProtocol,
    },
  };
}

export const INITIAL_SUGGESTIONS = [
  'Create a technical interviewer for senior backend engineers focusing on distributed systems, high-throughput APIs, and database partitioning.',
  'Design an interviewer skill for Lead Product Managers assessing product vision, metric trade-offs, and cross-functional leadership.',
  'Build a staff frontend architecture interviewer evaluating web vitals, state topology, client performance, and design systems.',
  'Design an SRE & Reliability interviewer testing incident triage, post-mortem analysis, disaster recovery, and zero-downtime deployments.',
];

export const FOLLOW_UP_SUGGESTIONS = [
  'Add a 15-minute system design round before behavioral',
  'Tune persona to be more Socratic and challenge edge cases',
  'Condense total interview timeline to 45 minutes',
  'Add 3-tier progressive hint escalation guardrail',
  'Add distributed consensus & partition tolerance probes',
  'Increase System Architecture rubric weight to 45%',
];

