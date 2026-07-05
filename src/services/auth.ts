import type { User, UserRole } from '../types';

export const MOCK_USERS: Record<UserRole, User> = {
  Employee: {
    id: 'emp-001',
    name: 'Amit Sharma',
    email: 'amit.sharma@ongc.co.in',
    role: 'Employee',
    department: 'Operations',
    designation: 'Senior Engineer (Production)',
    experienceYears: 6,
    location: 'Mumbai Offshore Asset',
    grade: 'E-3',
    ratingPreviousYear: 'Outstanding (A1)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  'Reporting Officer': {
    id: 'mgr-001',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@ongc.co.in',
    role: 'Reporting Officer',
    department: 'Operations',
    designation: 'Manager (Production Operations)',
    experienceYears: 14,
    location: 'Mumbai Offshore Asset',
    grade: 'E-5',
    ratingPreviousYear: 'Very Good (A2)',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  },
  'Reviewing Officer': {
    id: 'rev-001',
    name: 'Vikram Malhotra',
    email: 'vikram.m@ongc.co.in',
    role: 'Reviewing Officer',
    department: 'Operations & Engineering',
    designation: 'General Manager (Offshore Services)',
    experienceYears: 22,
    location: 'Mumbai Regional Office',
    grade: 'E-7',
    ratingPreviousYear: 'Outstanding (A1)',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
  },
  'Department Head': {
    id: 'dir-001',
    name: 'Dr. Sunita Rao',
    email: 'sunita.rao@ongc.co.in',
    role: 'Department Head',
    department: 'Production & Exploration Services',
    designation: 'Director (Operations & Asset Management)',
    experienceYears: 28,
    location: 'ONGC Delhi HQ',
    grade: 'E-9',
    ratingPreviousYear: 'Outstanding (A1)',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  },
  'HR Administrator': {
    id: 'hr-001',
    name: 'Priyanka Sen',
    email: 'priyanka.sen@ongc.co.in',
    role: 'HR Administrator',
    department: 'Human Resources Development',
    designation: 'Deputy General Manager (HR)',
    experienceYears: 16,
    location: 'ONGC Delhi Corporate Office',
    grade: 'E-6',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  },
  'System Administrator': {
    id: 'sys-001',
    name: 'Devendra Patel',
    email: 'devendra.patel@ongc.co.in',
    role: 'System Administrator',
    department: 'Information Technology',
    designation: 'Chief Manager (IT Security & Infrastructure)',
    experienceYears: 18,
    location: 'ONGC Dehradun IT Center',
    grade: 'E-6',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  },
};

const ACTIVE_ROLE_KEY = 'cpip_active_role';

export const authService = {
  getCurrentRole(): UserRole {
    const saved = localStorage.getItem(ACTIVE_ROLE_KEY);
    if (saved && Object.keys(MOCK_USERS).includes(saved)) {
      return saved as UserRole;
    }
    return 'Employee'; // default role
  },

  setCurrentRole(role: UserRole): User {
    localStorage.setItem(ACTIVE_ROLE_KEY, role);
    const user = MOCK_USERS[role];
    this.logAction(user, 'Switch Role', `Switched active preview role to: ${role}`);
    return user;
  },

  getCurrentUser(): User {
    const role = this.getCurrentRole();
    return MOCK_USERS[role];
  },

  logout(): void {
    localStorage.removeItem(ACTIVE_ROLE_KEY);
  },

  logAction(user: User, action: string, details: string): void {
    const logs = JSON.parse(localStorage.getItem('cpip_audit_logs') || '[]');
    const newLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      details,
      ipAddress: '10.200.45.122', // Mock internal corporate network IP
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    localStorage.setItem('cpip_audit_logs', JSON.stringify(logs.slice(0, 500))); // Cap logs at 500 entries
  },

  getAuditLogs(): any[] {
    return JSON.parse(localStorage.getItem('cpip_audit_logs') || '[]');
  },

  clearAuditLogs(): void {
    localStorage.setItem('cpip_audit_logs', JSON.stringify([]));
  }
};
