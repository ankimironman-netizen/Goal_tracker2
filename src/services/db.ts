import type { Goal, Milestone, Evidence, Notification, AuditLog, PerformanceScore, User } from '../types';
import { authService, MOCK_USERS } from './auth';

// Keys for local storage
const GOALS_KEY = 'cpip_goals';
const MILESTONES_KEY = 'cpip_milestones';
const EVIDENCE_KEY = 'cpip_evidence';
const NOTIFICATIONS_KEY = 'cpip_notifications';
const SCORES_KEY = 'cpip_scores';
const SEEDED_KEY = 'cpip_db_seeded';

export const MOCK_EMPLOYEES: User[] = [
  MOCK_USERS.Employee, // Amit Sharma (emp-001)
  {
    id: 'emp-002',
    name: 'Rohan Das',
    email: 'rohan.das@ongc.co.in',
    role: 'Employee',
    department: 'Operations',
    designation: 'Senior Engineer (Drilling)',
    experienceYears: 5,
    location: 'Mumbai Offshore Asset',
    grade: 'E-3',
    ratingPreviousYear: 'Very Good (A2)',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'emp-003',
    name: 'Vikram Singh',
    email: 'vikram.singh@ongc.co.in',
    role: 'Employee',
    department: 'Operations',
    designation: 'Assistant Executive Engineer',
    experienceYears: 3,
    location: 'Mumbai Offshore Asset',
    grade: 'E-2',
    ratingPreviousYear: 'Meets Expectations (A3)',
    avatarUrl: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&auto=format&fit=crop&q=80',
  }
];

// Initial Seed Data
const INITIAL_GOALS: Goal[] = [
  {
    id: 'goal-001',
    employeeId: 'emp-001',
    title: 'Optimize Production Output on Rig Sagar Samrat',
    description: 'Monitor flow rates, calibrate telemetry sensors, and manage production loops on Rig Sagar Samrat to stabilize daily crude levels.',
    expectedOutput: 'Maintain daily crude yield at average 12,000 barrels per day with zero pressure drop failures.',
    priority: 'High',
    category: 'Operations',
    targetDate: '2026-07-28',
    weightage: 40,
    expectedDeliverables: 'Production logs, Telemetry audit files, Flow rate chart exports.',
    riskLevel: 'Medium',
    dependencies: ['Procurement Department (for secondary separator valve seals)'],
    status: 'Approved',
    month: '2026-07',
    progress: 75,
    managerComment: 'Excellent start to the production cycle. Keep monitoring the telemetry sensors closely.',
    aiSmartFeedback: 'Goal looks SMART. Specific (Rig Sagar Samrat), Measurable (12,000 barrels/day), Achievable, Relevant (Operations), Time-bound (28 July 2026).'
  },
  {
    id: 'goal-002',
    employeeId: 'emp-001',
    title: 'Conduct Rig Safety (HSE) Compliance Audit',
    description: 'Audit safety protocols, inspect deck gas detection lines, and run simulator training drills for rig emergency teams.',
    expectedOutput: '100% compliance score on Rig safety inspection protocols.',
    priority: 'Critical',
    category: 'Safety',
    targetDate: '2026-07-25',
    weightage: 30,
    expectedDeliverables: 'HSE signed inspection book, Incident simulator report, closed hazard logs.',
    riskLevel: 'Low',
    dependencies: [],
    status: 'Approved',
    month: '2026-07',
    progress: 50,
    managerComment: 'Critical priority. Ensure drill timings are coordinated during shift handovers.',
    aiSmartFeedback: 'Goal looks SMART. Specific (Rig safety protocols), Measurable (100% compliance), Achievable, Relevant, Time-bound (25 July 2026).'
  },
  {
    id: 'goal-003',
    employeeId: 'emp-001',
    title: 'Deploy SAP Maintenance Logging System V2',
    description: 'Configure and roll out secondary database schemas on the internal server to speed up preventative maintenance reports entries.',
    expectedOutput: 'Reduce log entries load time on handheld SAP devices by 25%.',
    priority: 'Medium',
    category: 'Innovation',
    targetDate: '2026-07-30',
    weightage: 30,
    expectedDeliverables: 'V2 Database schema draft, speed optimization benchmarks, user feedback spreadsheet.',
    riskLevel: 'High',
    dependencies: ['IT Infrastructure team (for server validation and database port clearance)'],
    status: 'Approved',
    month: '2026-07',
    progress: 25,
    managerComment: 'Ensure that IT infrastructure signs off on network port changes before deploying beta schemas.',
    aiSmartFeedback: 'SMART Goal Analysis: Measurable (25% speed enhancement), Specific (SAP Maintenance logging), but Risk Level is High due to heavy IT dependency.'
  },
  {
    id: 'goal-004',
    employeeId: 'emp-001',
    title: 'Improve Oil Well Telemetry System',
    description: 'Install advanced telemetry telemetry loops on secondary drills.',
    expectedOutput: 'Enhance accuracy.',
    priority: 'Medium',
    category: 'Operations',
    targetDate: '2026-07-29',
    weightage: 20,
    expectedDeliverables: 'Telemetry logs.',
    riskLevel: 'Medium',
    dependencies: [],
    status: 'Draft',
    month: '2026-07',
    progress: 0,
    aiSmartFeedback: 'AI SMART Suggestion: "Enhance accuracy" is too vague. Recommend changing expected output to: "Achieve telemetry transmission reliability of 99.5% and reduce packet losses by 30% before 29 July."'
  },
  // emp-002 goals (Rohan Das)
  {
    id: 'goal-005',
    employeeId: 'emp-002',
    title: 'Optimize Casing Design on Rig Sagar Bhushan',
    description: 'Analyze stress logs, run simulations, and deploy structural casings for Rig Sagar Bhushan to reinforce borehole stability.',
    expectedOutput: 'Achieve casing integrity compliance rate of 100% and reduce down-time by 10 hrs.',
    priority: 'High',
    category: 'Operations',
    targetDate: '2026-07-27',
    weightage: 50,
    expectedDeliverables: 'Casing logs, stress calculations, QA checkoffs.',
    riskLevel: 'High',
    dependencies: ['Exploration Team'],
    status: 'Approved',
    month: '2026-07',
    progress: 90,
    managerComment: 'Good structural approach. Ensure drilling bits are inspected.',
    aiSmartFeedback: 'Goal is SMART. Meets operations guidelines.'
  },
  {
    id: 'goal-006',
    employeeId: 'emp-002',
    title: 'Contractor SLA Audit & Compliance',
    description: 'Review SLA agreements, log performance metrics, and audit vendor drill rentals logs.',
    expectedOutput: 'Review 5 vendor files and identify contract cost leakages of at least ₹5 Lakhs.',
    priority: 'Medium',
    category: 'Procurement',
    targetDate: '2026-07-29',
    weightage: 50,
    expectedDeliverables: 'SLA Audit spreadsheet, Vendor leakage summary report.',
    riskLevel: 'Low',
    dependencies: [],
    status: 'Approved',
    month: '2026-07',
    progress: 60,
    managerComment: 'Important cost-saving initiative.',
    aiSmartFeedback: 'Goal is SMART.'
  },
  // emp-003 goals (Vikram Singh)
  {
    id: 'goal-007',
    employeeId: 'emp-003',
    title: 'Recalibrate Subsea Valve Flow Meters',
    description: 'Calibrate subsea flow transducers on Wells B-3 and B-4 to restore exact telemetry data loops.',
    expectedOutput: 'Restore readings telemetry errors to under 0.5% tolerance levels.',
    priority: 'High',
    category: 'Operations',
    targetDate: '2026-07-26',
    weightage: 45,
    expectedDeliverables: 'Transducer logs, data transmission reports.',
    riskLevel: 'Medium',
    dependencies: ['IT Port Control'],
    status: 'Approved',
    month: '2026-07',
    progress: 40,
    managerComment: 'Focus on sensor calibrations during shifts.',
    aiSmartFeedback: 'Goal is SMART.'
  },
  {
    id: 'goal-008',
    employeeId: 'emp-003',
    title: 'Deck Gas Deluge Stress Test Simulation',
    description: 'Conduct stress validation tests on sub-deck deluge triggers and methane gas sniffers.',
    expectedOutput: 'Achieve simulator trigger delay under 2.5 seconds with 100% spray coverage.',
    priority: 'Critical',
    category: 'Safety',
    targetDate: '2026-07-24',
    weightage: 55,
    expectedDeliverables: 'Spray check sheets, methane threshold logs.',
    riskLevel: 'Low',
    dependencies: [],
    status: 'Approved',
    month: '2026-07',
    progress: 80,
    managerComment: 'Critical safety indicator. Coordinate with shift captains.',
    aiSmartFeedback: 'Goal is SMART.'
  }
];

const INITIAL_MILESTONES: Milestone[] = [
  // Goal 1 (Production Output) - Progress: 75%
  {
    id: 'm-101',
    goalId: 'goal-001',
    weekNumber: 1,
    task: 'Calibrate flow sensors on Rig Well-4 & Well-5',
    description: 'Adjust data telemetry outputs to align production readings with standard flow meter baselines.',
    dueDate: '2026-07-07',
    estimatedEffort: '10 hrs',
    actualEffort: '9 hrs',
    completionPercentage: 100,
    remarks: 'Sensors calibrated successfully. Output transmission is steady.',
    isBlocked: false,
    evidenceId: 'ev-001'
  },
  {
    id: 'm-102',
    goalId: 'goal-001',
    weekNumber: 2,
    task: 'Pressure stress test gas separation valves',
    description: 'Run pressure loop testing on the rigs primary gas separators to identify hairline seal wear.',
    dueDate: '2026-07-14',
    estimatedEffort: '12 hrs',
    actualEffort: '14 hrs',
    completionPercentage: 100,
    remarks: 'Slight seal wear identified and replaced. Secondary valves passed with 100% score.',
    isBlocked: false,
    evidenceId: 'ev-002'
  },
  {
    id: 'm-103',
    goalId: 'goal-001',
    weekNumber: 3,
    task: 'Run peak flow trials on rig pipelines',
    description: 'Open flow loops up to 13,000 barrels capacity for a 6-hour test cycle to gauge stability.',
    dueDate: '2026-07-21',
    estimatedEffort: '15 hrs',
    actualEffort: '15 hrs',
    completionPercentage: 100,
    remarks: 'Pipeline handled peak flow rates without any temperature spikes or anomalies.',
    isBlocked: false,
    evidenceId: 'ev-003'
  },
  {
    id: 'm-104',
    goalId: 'goal-001',
    weekNumber: 4,
    task: 'Compile final production reports & log to SAP',
    description: 'Aggregate weekly outputs, compile standard reports and upload files to the central SAP dashboard.',
    dueDate: '2026-07-28',
    estimatedEffort: '8 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Awaiting final week flow rates statistics.',
    isBlocked: false
  },

  // Goal 2 (HSE Compliance) - Progress: 50%
  {
    id: 'm-201',
    goalId: 'goal-002',
    weekNumber: 1,
    task: 'Inspect fire extinguishers & deck deluge systems',
    description: 'Verify weight and pressure of 45 hand extinguishers and run safety audits on the main deck fire deluge nozzles.',
    dueDate: '2026-07-06',
    estimatedEffort: '8 hrs',
    actualEffort: '8 hrs',
    completionPercentage: 100,
    remarks: 'All extinguishers weight tags signed. 2 nozzles replaced on the deluge system.',
    isBlocked: false,
    evidenceId: 'ev-004'
  },
  {
    id: 'm-202',
    goalId: 'goal-002',
    weekNumber: 2,
    task: 'Audit gas detection sensors on upper and lower deck',
    description: 'Recalibrate infrared methane sensors to register alarms at standard thresholds.',
    dueDate: '2026-07-13',
    estimatedEffort: '10 hrs',
    actualEffort: '12 hrs',
    completionPercentage: 100,
    remarks: '12 deck sensors tested. Recalibrated upper deck loop B to clear false positives.',
    isBlocked: false,
    evidenceId: 'ev-005'
  },
  {
    id: 'm-203',
    goalId: 'goal-002',
    weekNumber: 3,
    task: 'Run rig evacuation drills simulator training',
    description: 'Execute surprise evacuation sirens and audit response crew coordination and staging times.',
    dueDate: '2026-07-20',
    estimatedEffort: '8 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Drill scheduled for early morning shift.',
    isBlocked: false
  },
  {
    id: 'm-204',
    goalId: 'goal-002',
    weekNumber: 4,
    task: 'Compile HSE checklist & submit reports',
    description: 'Consolidate all findings into the monthly HSE checklist and submit it for Reporting Officer review.',
    dueDate: '2026-07-25',
    estimatedEffort: '6 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Dependent on drill simulator completion.',
    isBlocked: false
  },

  // Goal 3 (SAP Maintenance Logging V2) - Progress: 25%
  {
    id: 'm-301',
    goalId: 'goal-003',
    weekNumber: 1,
    task: 'Map legacy maintenance workflow logs',
    description: 'Review existing fields and design simplified tables to merge operational logs.',
    dueDate: '2026-07-08',
    estimatedEffort: '14 hrs',
    actualEffort: '14 hrs',
    completionPercentage: 100,
    remarks: 'Workflow simplified from 18 fields down to 10 key entry points.',
    isBlocked: false
  },
  {
    id: 'm-302',
    goalId: 'goal-003',
    weekNumber: 2,
    task: 'Configure test database on internal network server',
    description: 'Deploy schemas on standard SQL server and clear port connections.',
    dueDate: '2026-07-15',
    estimatedEffort: '10 hrs',
    actualEffort: '4 hrs',
    completionPercentage: 0,
    remarks: 'Blocked: Awaiting IT Infrastructure team server approval. IT Ticket ref: #ONGC-887.',
    isBlocked: true,
    blockReason: 'IT Infrastructure server validation pending'
  },
  {
    id: 'm-303',
    goalId: 'goal-003',
    weekNumber: 3,
    task: 'Conduct beta entry trials with drilling operators',
    description: 'Provide operators with beta handheld device and measure log entry speed.',
    dueDate: '2026-07-22',
    estimatedEffort: '12 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Cannot proceed until server issues are resolved.',
    isBlocked: false
  },
  {
    id: 'm-304',
    goalId: 'goal-003',
    weekNumber: 4,
    task: 'Deploy system to production & train crew',
    description: 'Conduct final deployment and host a 1-hour workshop on device usage.',
    dueDate: '2026-07-30',
    estimatedEffort: '10 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Pending milestone 3 results.',
    isBlocked: false
  },

  // Goal 5 Milestones (Rohan Das, Progress 90%)
  {
    id: 'm-501',
    goalId: 'goal-005',
    weekNumber: 1,
    task: 'Compile stress simulation templates',
    description: 'Set up software boundary conditions for Rig Sagar Bhushan stress checks.',
    dueDate: '2026-07-06',
    estimatedEffort: '10 hrs',
    actualEffort: '10 hrs',
    completionPercentage: 100,
    remarks: 'Templates completed and verified.',
    isBlocked: false
  },
  {
    id: 'm-502',
    goalId: 'goal-005',
    weekNumber: 2,
    task: 'Calibrate casing guides & stabilizers',
    description: 'Inspect physical borehole alignments.',
    dueDate: '2026-07-13',
    estimatedEffort: '12 hrs',
    actualEffort: '12 hrs',
    completionPercentage: 100,
    remarks: 'Stabilizers successfully calibrated.',
    isBlocked: false
  },
  {
    id: 'm-503',
    goalId: 'goal-005',
    weekNumber: 3,
    task: 'Execute test drill run & log vibration indexes',
    description: 'Run 12 hours continuous rotation test.',
    dueDate: '2026-07-20',
    estimatedEffort: '15 hrs',
    actualEffort: '15 hrs',
    completionPercentage: 100,
    remarks: 'Vibration indexes within limits.',
    isBlocked: false
  },
  {
    id: 'm-504',
    goalId: 'goal-005',
    weekNumber: 4,
    task: 'Finalize bore stabilization log',
    description: 'Generate borehole logs files and upload to operations pool.',
    dueDate: '2026-07-27',
    estimatedEffort: '8 hrs',
    actualEffort: '6 hrs',
    completionPercentage: 60,
    remarks: 'Draft logs generated. Awaiting final QA signatures.',
    isBlocked: false
  },

  // Goal 6 Milestones (Rohan Das, Progress 60%)
  {
    id: 'm-601',
    goalId: 'goal-006',
    weekNumber: 1,
    task: 'Log contractor rates files',
    description: 'Consolidate rental bills from 3 secondary drilling bits providers.',
    dueDate: '2026-07-08',
    estimatedEffort: '10 hrs',
    actualEffort: '10 hrs',
    completionPercentage: 100,
    remarks: 'Rates loaded.',
    isBlocked: false
  },
  {
    id: 'm-602',
    goalId: 'goal-006',
    weekNumber: 2,
    task: 'Audit 3 contractor SLA compliance documents',
    description: 'Verify hourly down-time charges vs SLA target clauses.',
    dueDate: '2026-07-15',
    estimatedEffort: '12 hrs',
    actualEffort: '11 hrs',
    completionPercentage: 100,
    remarks: 'Found discrepancy in billing hours on secondary bit rental.',
    isBlocked: false
  },
  {
    id: 'm-603',
    goalId: 'goal-006',
    weekNumber: 3,
    task: 'Conduct contract audit meetings',
    description: 'Coordinate with procurement and vendor legal reps.',
    dueDate: '2026-07-22',
    estimatedEffort: '12 hrs',
    actualEffort: '5 hrs',
    completionPercentage: 40,
    remarks: 'Initial meeting held. Awaiting cost adjustments validation.',
    isBlocked: false
  },
  {
    id: 'm-604',
    goalId: 'goal-006',
    weekNumber: 4,
    task: 'Publish cost leakages final summary report',
    description: 'Summarize leakage values and present to Operations director.',
    dueDate: '2026-07-29',
    estimatedEffort: '8 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Pending audit completions.',
    isBlocked: false
  },

  // Goal 7 Milestones (Vikram Singh, Progress 40%)
  {
    id: 'm-701',
    goalId: 'goal-007',
    weekNumber: 1,
    task: 'Inspect subsea well transducer seals',
    description: 'Check physical status of telemetry pressure transducers.',
    dueDate: '2026-07-06',
    estimatedEffort: '10 hrs',
    actualEffort: '10 hrs',
    completionPercentage: 100,
    remarks: 'Transducer seals intact on Well B-3.',
    isBlocked: false
  },
  {
    id: 'm-702',
    goalId: 'goal-007',
    weekNumber: 2,
    task: 'Calibrate subsea flow meter sensors',
    description: 'Verify sensor calibration logs.',
    dueDate: '2026-07-13',
    estimatedEffort: '12 hrs',
    actualEffort: '12 hrs',
    completionPercentage: 60,
    remarks: 'Flow sensors are slightly offset. Transducer calibration is in-progress.',
    isBlocked: false
  },
  {
    id: 'm-703',
    goalId: 'goal-007',
    weekNumber: 3,
    task: 'Calibrate telemetry transmission loops',
    description: 'Deploy transmission updates to remote server.',
    dueDate: '2026-07-20',
    estimatedEffort: '12 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Blocked: Awaiting IT infrastructure port clearance.',
    isBlocked: true,
    blockReason: 'IT Port Control clearance pending'
  },
  {
    id: 'm-704',
    goalId: 'goal-007',
    weekNumber: 4,
    task: 'Verify data readings discrepancy levels',
    description: 'Validate telemetries logs.',
    dueDate: '2026-07-26',
    estimatedEffort: '8 hrs',
    actualEffort: '0 hrs',
    completionPercentage: 0,
    remarks: 'Pending loop calibrations.',
    isBlocked: false
  },

  // Goal 8 Milestones (Vikram Singh, Progress 80%)
  {
    id: 'm-801',
    goalId: 'goal-008',
    weekNumber: 1,
    task: 'Verify methane sensor battery logs',
    description: 'Inspect status of 30 deck methane sensor battery modules.',
    dueDate: '2026-07-05',
    estimatedEffort: '8 hrs',
    actualEffort: '8 hrs',
    completionPercentage: 100,
    remarks: 'Battery logs signed. 2 units replaced.',
    isBlocked: false
  },
  {
    id: 'm-802',
    goalId: 'goal-008',
    weekNumber: 2,
    task: 'Test deck deluge triggers valves',
    description: 'Execute pneumatic checks on pressure triggers.',
    dueDate: '2026-07-12',
    estimatedEffort: '10 hrs',
    actualEffort: '10 hrs',
    completionPercentage: 100,
    remarks: 'Deluge valves calibrated. 100% flow pressure.',
    isBlocked: false
  },
  {
    id: 'm-803',
    goalId: 'goal-008',
    weekNumber: 3,
    task: 'Execute deluge simulation drill',
    description: 'Run full deluge pressure simulation.',
    dueDate: '2026-07-19',
    estimatedEffort: '12 hrs',
    actualEffort: '12 hrs',
    completionPercentage: 100,
    remarks: 'Coverage tests successful. Delay was 2.1 seconds.',
    isBlocked: false
  },
  {
    id: 'm-804',
    goalId: 'goal-008',
    weekNumber: 4,
    task: 'Publish deluge simulator spray sheets',
    description: 'Generate report and upload to safety portal.',
    dueDate: '2026-07-24',
    estimatedEffort: '8 hrs',
    actualEffort: '2 hrs',
    completionPercentage: 20,
    remarks: 'Logs compiled. Drafting final sheets.',
    isBlocked: false
  }
];

const INITIAL_EVIDENCE: Evidence[] = [
  {
    id: 'ev-001',
    goalId: 'goal-001',
    milestoneId: 'm-101',
    title: 'Flow Sensor Calibration Log Sheet',
    fileType: 'pdf',
    fileName: 'Telemetry_Calibration_Log_W1.pdf',
    fileSize: '1.4 MB',
    uploadDate: '2026-07-06',
    fileUrl: '#'
  },
  {
    id: 'ev-002',
    goalId: 'goal-001',
    milestoneId: 'm-102',
    title: 'Pressure Stress Test Spreadsheet',
    fileType: 'excel',
    fileName: 'Pressure_Valve_Stress_Test_Report.xlsx',
    fileSize: '840 KB',
    uploadDate: '2026-07-12',
    fileUrl: '#'
  },
  {
    id: 'ev-003',
    goalId: 'goal-001',
    milestoneId: 'm-103',
    title: 'Rig Sagar Samrat peak flow rates',
    fileType: 'pdf',
    fileName: 'Rig_Sagar_Samrat_Flow_Test.pdf',
    fileSize: '2.1 MB',
    uploadDate: '2026-07-20',
    fileUrl: '#'
  },
  {
    id: 'ev-004',
    goalId: 'goal-002',
    milestoneId: 'm-201',
    title: 'Deluge system test logs',
    fileType: 'pdf',
    fileName: 'Fire_Drills_Signoff_Jul2026.pdf',
    fileSize: '920 KB',
    uploadDate: '2026-07-05',
    fileUrl: '#'
  },
  {
    id: 'ev-005',
    goalId: 'goal-002',
    milestoneId: 'm-202',
    title: 'Drilling deck sensors photo',
    fileType: 'image',
    fileName: 'Drilling_Deck_Safety_Inspection.jpg',
    fileSize: '3.4 MB',
    uploadDate: '2026-07-13',
    fileUrl: '#'
  }
];

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-001',
    userId: 'emp-001',
    title: 'Goal Approved',
    message: 'Your monthly goal "Optimize Production Output" has been approved by Rajesh Kumar.',
    type: 'success',
    isRead: false,
    createdAt: '2026-07-02T10:15:00Z'
  },
  {
    id: 'notif-002',
    userId: 'emp-001',
    title: 'Dependency Warning',
    message: 'Your milestone "Configure test database" is marked as blocked by IT infrastructure.',
    type: 'warning',
    isRead: false,
    createdAt: '2026-07-15T14:30:00Z'
  },
  {
    id: 'notif-003',
    userId: 'mgr-001',
    title: 'Goal Awaiting Approval',
    message: 'Amit Sharma has submitted 1 new goal: "Improve Oil Well Telemetry System".',
    type: 'info',
    isRead: false,
    createdAt: '2026-07-02T11:00:00Z'
  },
  {
    id: 'notif-004',
    userId: 'mgr-001',
    title: 'Milestone Risk Alert',
    message: 'Milestone "Inspect fire extinguishers" completed with higher actual effort (12 hrs vs 10 hrs).',
    type: 'warning',
    isRead: true,
    createdAt: '2026-07-13T17:00:00Z'
  }
];

const INITIAL_SCORES: PerformanceScore[] = [
  // emp-001 July 2026
  {
    id: 'score-003',
    employeeId: 'emp-001',
    month: '2026-07',
    monthlyScore: 78,
    goalCompletionRate: 50,
    consistencyScore: 85,
    timelinessScore: 90,
    qualityScore: 80,
    aiConfidenceScore: 92,
    performanceIndex: 82
  },
  // June
  {
    id: 'score-002',
    employeeId: 'emp-001',
    month: '2026-06',
    monthlyScore: 92,
    goalCompletionRate: 100,
    consistencyScore: 95,
    timelinessScore: 94,
    qualityScore: 92,
    managerRating: 4.8,
    aiConfidenceScore: 95,
    performanceIndex: 93
  },
  // May
  {
    id: 'score-001',
    employeeId: 'emp-001',
    month: '2026-05',
    monthlyScore: 88,
    goalCompletionRate: 100,
    consistencyScore: 90,
    timelinessScore: 88,
    qualityScore: 90,
    managerRating: 4.5,
    aiConfidenceScore: 91,
    performanceIndex: 89
  },
  // emp-002 scores
  {
    id: 'score-004',
    employeeId: 'emp-002',
    month: '2026-07',
    monthlyScore: 79,
    goalCompletionRate: 75,
    consistencyScore: 83,
    timelinessScore: 81,
    qualityScore: 78,
    managerRating: 4.0,
    aiConfidenceScore: 89,
    performanceIndex: 80
  },
  {
    id: 'score-005',
    employeeId: 'emp-002',
    month: '2026-06',
    monthlyScore: 84,
    goalCompletionRate: 90,
    consistencyScore: 86,
    timelinessScore: 85,
    qualityScore: 82,
    managerRating: 4.2,
    aiConfidenceScore: 90,
    performanceIndex: 84
  },
  // emp-003 scores
  {
    id: 'score-006',
    employeeId: 'emp-003',
    month: '2026-07',
    monthlyScore: 68,
    goalCompletionRate: 60,
    consistencyScore: 72,
    timelinessScore: 74,
    qualityScore: 68,
    managerRating: 3.5,
    aiConfidenceScore: 81,
    performanceIndex: 69
  }
];

export const dbService = {
  initialize(): void {
    if (localStorage.getItem(SEEDED_KEY)) return;

    localStorage.setItem(GOALS_KEY, JSON.stringify(INITIAL_GOALS));
    localStorage.setItem(MILESTONES_KEY, JSON.stringify(INITIAL_MILESTONES));
    localStorage.setItem(EVIDENCE_KEY, JSON.stringify(INITIAL_EVIDENCE));
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.setItem(SCORES_KEY, JSON.stringify(INITIAL_SCORES));
    
    // Seed initial audit log
    const seedLog: AuditLog = {
      id: 'log-seed',
      userId: 'sys-001',
      userName: 'Devendra Patel',
      userRole: 'System Administrator',
      action: 'Initialize DB',
      details: 'System initial seed data loaded successfully into LocalStorage.',
      ipAddress: '127.0.0.1',
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cpip_audit_logs', JSON.stringify([seedLog]));
    
    localStorage.setItem(SEEDED_KEY, 'true');
  },

  // TEAM CONTEXT RETRIEVER HELPERS
  getTeamRoster(): User[] {
    return MOCK_EMPLOYEES;
  },

  getEmployeeById(empId: string): User | undefined {
    return MOCK_EMPLOYEES.find(e => e.id === empId);
  },

  // GOALS CRUD
  getGoals(employeeId?: string): Goal[] {
    this.initialize();
    const goals: Goal[] = JSON.parse(localStorage.getItem(GOALS_KEY) || '[]');
    if (employeeId) {
      return goals.filter(g => g.employeeId === employeeId);
    }
    return goals;
  },

  saveGoal(goal: Goal, activeUser: User): void {
    const goals = this.getGoals();
    const index = goals.findIndex(g => g.id === goal.id);
    
    if (index >= 0) {
      goals[index] = goal;
      authService.logAction(activeUser, 'Update Goal', `Updated goal: "${goal.title}"`);
    } else {
      goals.push(goal);
      authService.logAction(activeUser, 'Create Goal', `Created goal: "${goal.title}"`);
    }
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
    this.recalculateGoalProgress(goal.id);
  },

  deleteGoal(goalId: string, activeUser: User): void {
    const goals = this.getGoals();
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const filtered = goals.filter(g => g.id !== goalId);
    localStorage.setItem(GOALS_KEY, JSON.stringify(filtered));

    // Remove associated milestones
    const allMilestones = this.getMilestones();
    const filteredMilestones = allMilestones.filter(m => m.goalId !== goalId);
    localStorage.setItem(MILESTONES_KEY, JSON.stringify(filteredMilestones));

    authService.logAction(activeUser, 'Delete Goal', `Deleted goal: "${goal.title}"`);
  },

  // MILESTONES CRUD
  getMilestones(goalId?: string): Milestone[] {
    this.initialize();
    const milestones: Milestone[] = JSON.parse(localStorage.getItem(MILESTONES_KEY) || '[]');
    if (goalId) {
      return milestones.filter(m => m.goalId === goalId);
    }
    return milestones;
  },

  saveMilestone(milestone: Milestone, activeUser: User): void {
    const milestones = this.getMilestones();
    const index = milestones.findIndex(m => m.id === milestone.id);
    
    if (index >= 0) {
      milestones[index] = milestone;
      authService.logAction(activeUser, 'Update Milestone', `Updated milestone Week ${milestone.weekNumber} for goal ID: ${milestone.goalId}`);
    } else {
      milestones.push(milestone);
      authService.logAction(activeUser, 'Create Milestone', `Created milestone Week ${milestone.weekNumber} for goal ID: ${milestone.goalId}`);
    }
    localStorage.setItem(MILESTONES_KEY, JSON.stringify(milestones));
    this.recalculateGoalProgress(milestone.goalId);
  },

  recalculateGoalProgress(goalId: string): void {
    const milestones = this.getMilestones(goalId);
    if (milestones.length === 0) return;

    // Calculate progress as direct average completion percentage of milestones
    const sum = milestones.reduce((acc, curr) => acc + curr.completionPercentage, 0);
    const avg = Math.round(sum / milestones.length);

    const goals = this.getGoals();
    const goalIndex = goals.findIndex(g => g.id === goalId);
    if (goalIndex >= 0) {
      goals[goalIndex].progress = avg;
      localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
      this.recalculatePerformanceScore(goals[goalIndex].employeeId, goals[goalIndex].month);
    }
  },

  // EVIDENCE CRUD
  getEvidence(goalId?: string): Evidence[] {
    this.initialize();
    const evidence: Evidence[] = JSON.parse(localStorage.getItem(EVIDENCE_KEY) || '[]');
    if (goalId) {
      return evidence.filter(e => e.goalId === goalId);
    }
    return evidence;
  },

  addEvidence(ev: Evidence, activeUser: User): void {
    const evidence = this.getEvidence();
    evidence.push(ev);
    localStorage.setItem(EVIDENCE_KEY, JSON.stringify(evidence));
    authService.logAction(activeUser, 'Upload Evidence', `Uploaded file: "${ev.fileName}" for goal ID: ${ev.goalId}`);
    
    // Link to milestone if applicable
    if (ev.milestoneId) {
      const milestones = this.getMilestones();
      const milestoneIdx = milestones.findIndex(m => m.id === ev.milestoneId);
      if (milestoneIdx >= 0) {
        milestones[milestoneIdx].evidenceId = ev.id;
        // set completion percentage to 100% when uploading evidence if it was zero
        if (milestones[milestoneIdx].completionPercentage === 0) {
          milestones[milestoneIdx].completionPercentage = 100;
        }
        localStorage.setItem(MILESTONES_KEY, JSON.stringify(milestones));
        this.recalculateGoalProgress(milestones[milestoneIdx].goalId);
      }
    }
  },

  // NOTIFICATIONS CRUD
  getNotifications(userId: string): Notification[] {
    this.initialize();
    const notifs: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    return notifs.filter(n => n.userId === userId || n.userId === 'all');
  },

  addNotification(n: Omit<Notification, 'id' | 'createdAt' | 'isRead'>): void {
    const notifs: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    const newNotif: Notification = {
      ...n,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    notifs.unshift(newNotif);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs.slice(0, 100)));
  },

  markNotificationAsRead(notifId: string): void {
    const notifs: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    const idx = notifs.findIndex(n => n.id === notifId);
    if (idx >= 0) {
      notifs[idx].isRead = true;
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs));
    }
  },

  // PERFORMANCE SCORES SYSTEM
  getPerformanceScores(employeeId: string): PerformanceScore[] {
    this.initialize();
    const scores: PerformanceScore[] = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
    return scores.filter(s => s.employeeId === employeeId).sort((a, b) => a.month.localeCompare(b.month));
  },

  recalculatePerformanceScore(employeeId: string, month: string): void {
    const goals = this.getGoals(employeeId).filter(g => g.month === month && g.status === 'Approved');
    const milestones = this.getMilestones();
    const employeeMilestones = milestones.filter(m => goals.some(g => g.id === m.goalId));

    if (goals.length === 0) return;

    // 1. Goal Completion Rate: weighted average progress
    let weightedProgressSum = 0;
    let totalWeight = 0;
    goals.forEach(g => {
      weightedProgressSum += g.progress * g.weightage;
      totalWeight += g.weightage;
    });
    const goalCompletionRate = totalWeight > 0 ? Math.round(weightedProgressSum / totalWeight) : 0;

    // 2. Consistency: standard deviation indicator based on milestone completions (excluding blocked tasks)
    const completions = employeeMilestones.filter(m => !m.isBlocked).map(m => m.completionPercentage);
    let consistencyScore = 100;
    if (completions.length > 0) {
      const avg = completions.reduce((a, b) => a + b, 0) / completions.length;
      const variance = completions.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / completions.length;
      const stdDev = Math.sqrt(variance);
      consistencyScore = Math.max(0, Math.round(100 - stdDev));
    }

    // 3. Timeliness: check actual effort vs estimated effort, and overdue items (insulating blocked tasks)
    let actualHours = 0;
    let estimatedHours = 0;
    let overdueCount = 0;

    employeeMilestones.forEach(m => {
      if (m.isBlocked) return; // Do not penalize blocked milestones!
      
      const act = parseInt(m.actualEffort) || 0;
      const est = parseInt(m.estimatedEffort) || 0;
      actualHours += act;
      estimatedHours += est;

      const due = new Date(m.dueDate);
      if (due < new Date() && m.completionPercentage < 100) {
        overdueCount++;
      }
    });

    let timelinessScore = 100;
    if (estimatedHours > 0) {
      const ratio = actualHours / estimatedHours;
      if (ratio > 1) {
        timelinessScore -= Math.min(20, (ratio - 1) * 50); // small penalty for running over hours
      }
    }
    timelinessScore -= overdueCount * 15;
    timelinessScore = Math.max(0, Math.round(timelinessScore));

    // 4. Quality: manager rating / feedback score equivalent, default to progress/completion
    const qualityScore = Math.round(goalCompletionRate * 0.95);

    // 5. Manager Rating (if available, e.g., 4.5/5) -> converted to a percentage out of 100
    const scores = this.getPerformanceScores(employeeId);
    const existingScoreIdx = scores.findIndex(s => s.month === month);
    const managerRating = existingScoreIdx >= 0 ? scores[existingScoreIdx].managerRating : undefined;
    const managerRatingPct = managerRating ? (managerRating / 5) * 100 : goalCompletionRate;

    // Composite indexes
    const monthlyScore = Math.round(
      goalCompletionRate * 0.4 +
      consistencyScore * 0.2 +
      timelinessScore * 0.2 +
      qualityScore * 0.2
    );

    const aiConfidenceScore = Math.round(85 + (consistencyScore / 10) + (timelinessScore / 20) - (overdueCount * 2));

    const performanceIndex = Math.round(
      monthlyScore * 0.7 + managerRatingPct * 0.3
    );

    const updatedScore: PerformanceScore = {
      id: existingScoreIdx >= 0 ? scores[existingScoreIdx].id : `score-${Date.now()}`,
      employeeId,
      month,
      monthlyScore,
      goalCompletionRate,
      consistencyScore,
      timelinessScore,
      qualityScore,
      managerRating,
      aiConfidenceScore,
      performanceIndex
    };

    const allScores: PerformanceScore[] = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
    const idx = allScores.findIndex(s => s.employeeId === employeeId && s.month === month);
    if (idx >= 0) {
      allScores[idx] = updatedScore;
    } else {
      allScores.push(updatedScore);
    }
    localStorage.setItem(SCORES_KEY, JSON.stringify(allScores));
  },

  updateManagerRating(employeeId: string, month: string, rating: number, activeUser: User): void {
    const allScores: PerformanceScore[] = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
    const idx = allScores.findIndex(s => s.employeeId === employeeId && s.month === month);
    if (idx >= 0) {
      allScores[idx].managerRating = rating;
      localStorage.setItem(SCORES_KEY, JSON.stringify(allScores));
      authService.logAction(activeUser, 'Rate Performance', `Assigned manager rating ${rating}/5 for employee ID: ${employeeId} month: ${month}`);
      this.recalculatePerformanceScore(employeeId, month);
    }
  },

  resetAllData(): void {
    localStorage.removeItem(SEEDED_KEY);
    localStorage.removeItem(GOALS_KEY);
    localStorage.removeItem(MILESTONES_KEY);
    localStorage.removeItem(EVIDENCE_KEY);
    localStorage.removeItem(NOTIFICATIONS_KEY);
    localStorage.removeItem(SCORES_KEY);
    localStorage.removeItem('cpip_audit_logs');
    this.initialize();
  }
};
