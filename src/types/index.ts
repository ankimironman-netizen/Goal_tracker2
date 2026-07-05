export type UserRole =
  | 'Employee'
  | 'Reporting Officer'
  | 'Reviewing Officer'
  | 'Department Head'
  | 'HR Administrator'
  | 'System Administrator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  designation: string;
  experienceYears: number;
  location: string;
  avatarUrl?: string;
  grade: string; // e.g., E-1, E-2 for PSU levels
  ratingPreviousYear?: string;
}

export type GoalStatus = 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected';

export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  expectedOutput: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  category: 'Operations' | 'Safety' | 'Compliance' | 'Finance' | 'Procurement' | 'Innovation' | 'HR';
  targetDate: string;
  weightage: number; // e.g., 20 for 20%
  expectedDeliverables: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  dependencies: string[];
  status: GoalStatus;
  month: string; // e.g., "2026-07"
  managerComment?: string;
  aiSmartFeedback?: string; // AI Smart goal suggestions
  progress: number; // 0-100, rollup from milestones
}

export interface Milestone {
  id: string;
  goalId: string;
  weekNumber: 1 | 2 | 3 | 4;
  task: string;
  description: string;
  dueDate: string;
  estimatedEffort: string; // e.g., "10 hrs"
  actualEffort: string; // e.g., "8 hrs"
  completionPercentage: number; // 0-100
  remarks: string;
  isBlocked: boolean;
  blockReason?: string;
  evidenceId?: string; // Links to uploaded evidence file
}

export interface Evidence {
  id: string;
  goalId: string;
  milestoneId?: string;
  title: string;
  fileType: 'pdf' | 'excel' | 'word' | 'image' | 'email' | 'video' | 'report';
  fileName: string;
  fileSize: string;
  uploadDate: string;
  fileUrl: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

export interface PerformanceScore {
  id: string;
  employeeId: string;
  month: string; // "2026-07"
  monthlyScore: number; // 0-100
  goalCompletionRate: number; // %
  consistencyScore: number; // %
  timelinessScore: number; // %
  qualityScore: number; // %
  managerRating?: number; // 1-5 scale
  aiConfidenceScore: number; // %
  performanceIndex: number; // composite index
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
