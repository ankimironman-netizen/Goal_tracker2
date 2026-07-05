import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  Star, 
  MessageSquare,
  Filter,
  Brain,
  FileSpreadsheet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend
} from 'recharts';
import type { Goal, Milestone, PerformanceScore, User } from '../types';
import { dbService } from '../services/db';
import { aiService } from '../services/ai';
import { MOCK_USERS } from '../services/auth';

interface ManagerDashboardProps {
  currentUser: User;
  triggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ 
  currentUser, 
  triggerNotification 
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string>('emp-001');
  const [teamGoals, setTeamGoals] = useState<Goal[]>([]);
  const [teamMilestones, setTeamMilestones] = useState<Milestone[]>([]);
  const [teamScores, setTeamScores] = useState<PerformanceScore[]>([]);
  
  // Feedback modal for rejection/approval comments
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [commentText, setCommentText] = useState('');
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [approvalAction, setApprovalAction] = useState<'Approve' | 'Reject'>('Approve');

  // Rating modal
  const [selectedScore, setSelectedScore] = useState<{ empId: string; name: string; score: PerformanceScore } | null>(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  const loadData = () => {
    const allGoals = dbService.getGoals();
    const allMilestones = dbService.getMilestones();
    
    setTeamGoals(allGoals);
    setTeamMilestones(allMilestones);

    const scoresList: PerformanceScore[] = [];
    const roster = dbService.getTeamRoster();
    roster.forEach(emp => {
      scoresList.push(...dbService.getPerformanceScores(emp.id));
    });
    setTeamScores(scoresList);
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // Goal approval actions
  const handleOpenCommentModal = (goal: Goal, action: 'Approve' | 'Reject') => {
    setSelectedGoal(goal);
    setApprovalAction(action);
    setCommentText(goal.managerComment || '');
    setIsCommentModalOpen(true);
  };

  const handleProcessGoalApproval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoal) return;

    const updatedGoal: Goal = {
      ...selectedGoal,
      status: approvalAction === 'Approve' ? 'Approved' : 'Rejected',
      managerComment: commentText
    };

    dbService.saveGoal(updatedGoal, currentUser);
    
    triggerNotification(
      `Goal ${approvalAction}d`,
      `Goal "${selectedGoal.title}" has been ${approvalAction === 'Approve' ? 'approved' : 'rejected'} with comments.`,
      approvalAction === 'Approve' ? 'success' : 'danger'
    );

    // If approved, trigger score recalculation
    if (approvalAction === 'Approve') {
      dbService.recalculatePerformanceScore(selectedGoal.employeeId, selectedGoal.month);
    }

    setIsCommentModalOpen(false);
    setSelectedGoal(null);
    setCommentText('');
    loadData();
  };

  // Performance Rating Actions
  const handleOpenRatingModal = (empId: string, name: string, score: PerformanceScore) => {
    setSelectedScore({ empId, name, score });
    setRatingStars(score.managerRating || 5);
    setIsRatingModalOpen(true);
  };

  const handleSaveRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScore) return;

    dbService.updateManagerRating(selectedScore.empId, selectedScore.score.month, ratingStars, currentUser);
    
    triggerNotification(
      'Performance Rated',
      `Assigned manager rating ${ratingStars}/5 to ${selectedScore.name} for ${selectedScore.score.month}.`,
      'success'
    );

    setIsRatingModalOpen(false);
    setSelectedScore(null);
    loadData();
  };

  // Computed team statistics
  const pendingGoals = teamGoals.filter(g => g.status === 'Pending Approval');
  
  // Find delayed milestones (overdue non-completed, non-blocked)
  const delayedTasksCount = teamMilestones.filter(m => {
    const isOverdue = new Date(m.dueDate) < new Date();
    return isOverdue && m.completionPercentage < 100 && !m.isBlocked;
  }).length;

  const blockedTasksCount = teamMilestones.filter(m => m.isBlocked).length;

  // Dynamic Roster profiles from mock database
  const teamRoster = dbService.getTeamRoster().map(emp => {
    const goalsCount = teamGoals.filter(g => g.employeeId === emp.id && g.month === '2026-07').length;
    const currentScore = teamScores.find(s => s.employeeId === emp.id && s.month === '2026-07') || {
      performanceIndex: 0, goalCompletionRate: 0, consistencyScore: 0, timelinessScore: 0, monthlyScore: 0, managerRating: 0
    };
    return {
      ...emp,
      goalsCount,
      currentScore
    };
  });

  // Selected Employee Diagnostics & AI Insights
  const selectedEmp = dbService.getEmployeeById(selectedEmpId) || teamRoster[0];
  const selectedEmpScore = teamScores.find(s => s.employeeId === selectedEmpId && s.month === '2026-07') || {
    performanceIndex: 0, goalCompletionRate: 0, consistencyScore: 0, timelinessScore: 0, monthlyScore: 0, managerRating: 0, aiConfidenceScore: 0
  };
  const selectedEmpGoals = teamGoals.filter(g => g.employeeId === selectedEmpId);
  const selectedEmpMilestones = teamMilestones.filter(m => selectedEmpGoals.some(g => g.id === m.goalId));

  const teamAiIntelligence = aiService.analyzePerformanceIntelligence(
    selectedEmpGoals,
    selectedEmpScore as any,
    selectedEmpMilestones
  );

  // Recharts Comparison Data Setup
  const teamComparisonData = teamRoster.map(member => ({
    name: member.name.split(' ')[0], // first name only
    'Goal Completion': member.currentScore.goalCompletionRate,
    'Consistency': member.currentScore.consistencyScore,
    'Timeliness': member.currentScore.timelinessScore,
    'Performance Index': member.currentScore.performanceIndex
  }));

  return (
    <div className="space-y-6">
      
      {/* 1. MANAGER STATS WIDGETS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Team Headcount</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">4 Employees</h3>
            <span className="text-[10px] text-slate-400 block mt-1">Operations Rig-B Group</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Awaiting Goal Approvals</span>
            <h3 className={`text-2xl font-black mt-1 ${pendingGoals.length > 0 ? 'text-amber-600 animate-pulse-subtle' : 'text-slate-900 dark:text-white'}`}>
              {pendingGoals.length} Goals
            </h3>
            <span className="text-[10px] text-slate-400 block mt-1">Needs structural review</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Delayed Milestones</span>
            <h3 className={`text-2xl font-black mt-1 ${delayedTasksCount > 0 ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>
              {delayedTasksCount} Tasks
            </h3>
            <span className="text-[10px] text-slate-400 block mt-1">Active delays flagged</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Dependency Roadblocks</span>
            <h3 className="text-2xl font-black mt-1 text-teal-600">{blockedTasksCount} Blocked</h3>
            <span className="text-[10px] text-slate-400 block mt-1">Insulated from scoring</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Filter className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 2. PENDING APPROVALS INTERFACE */}
      {pendingGoals.length > 0 && (
        <div className="bg-white dark:bg-slate-950 border border-amber-250 dark:border-amber-900/40 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
            <Clock className="h-4.5 w-4.5 text-amber-500" />
            <span>Goals Awaiting Approval Review ({pendingGoals.length})</span>
          </h4>
          
          <div className="divide-y divide-slate-100 dark:divide-slate-900 space-y-3">
            {pendingGoals.map((goal) => {
              const emp = MOCK_USERS['Employee']; // Amit is employee
              return (
                <div key={goal.id} className="pt-3 first:pt-0 flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{emp.name}</span>
                      <span className="text-[10px] text-slate-450">({emp.designation})</span>
                      <span className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded">
                        Weight: {goal.weightage}% &bull; {goal.priority} Priority
                      </span>
                    </div>
                    <h5 className="font-bold text-xs text-slate-750 dark:text-slate-100">{goal.title}</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{goal.description}</p>
                    <p className="text-[10px] text-slate-450 dark:text-slate-500 italic">
                      Expected Output: "{goal.expectedOutput}"
                    </p>
                    {goal.aiSmartFeedback && (
                      <div className="flex items-center gap-1.5 text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 p-2 rounded-lg">
                        <Brain className="h-4 w-4" />
                        <span><strong>AI Smart Validator Check:</strong> {goal.aiSmartFeedback}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 shrink-0 md:self-center">
                    <button 
                      onClick={() => handleOpenCommentModal(goal, 'Approve')}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-500 transition shadow-xs"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button 
                      onClick={() => handleOpenCommentModal(goal, 'Reject')}
                      className="flex items-center gap-1 px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-500 transition shadow-xs"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. TEAM ROSTER PROGRESS TABLE */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-850 pb-3">
          <div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Active Team Roster (Jul 2026)</h4>
            <p className="text-xs text-slate-400">Continuous scoring calculations matching HRMS data integration</p>
          </div>
          <button className="flex items-center gap-1 px-3 py-1.5 border border-slate-350 rounded-lg text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-900 transition">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Exporter spreadsheet
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-900 text-slate-450 font-bold">
                <th className="py-3 px-2">Employee Name</th>
                <th className="py-3 px-2">Grade</th>
                <th className="py-3 px-2">Active Goals</th>
                <th className="py-3 px-2">Goal Completion</th>
                <th className="py-3 px-2 text-center">Consistency</th>
                <th className="py-3 px-2 text-center">Timeliness</th>
                <th className="py-3 px-2 text-center">Index Score</th>
                <th className="py-3 px-2 text-center">Manager Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
              {teamRoster.map((member) => {
                const isSelected = selectedEmpId === member.id;
                return (
                  <tr 
                    key={member.id} 
                    onClick={() => setSelectedEmpId(member.id)}
                    className={`cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-900/70 ${
                      isSelected 
                        ? 'bg-gradient-to-r from-teal-500/10 to-indigo-500/10 dark:from-teal-950/20 dark:to-indigo-950/20 border-l-4 border-teal-500' 
                        : ''
                    }`}
                  >
                    <td className="py-3.5 px-2 flex items-center gap-3">
                      <img 
                        src={member.avatarUrl} 
                        alt={member.name} 
                        className="h-9 w-9 rounded-full border border-slate-200 object-cover"
                      />
                      <div>
                        <span className="font-bold block text-slate-800 dark:text-slate-200">{member.name}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{member.designation}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-2 font-semibold text-slate-500">{member.grade}</td>
                    <td className="py-3.5 px-2 font-bold text-slate-800 dark:text-slate-300">{member.goalsCount} goals</td>
                    <td className="py-3.5 px-2 min-w-36">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden shrink-0">
                          <div className="bg-teal-500 h-full rounded-full" style={{ width: `${member.currentScore.goalCompletionRate}%` }}></div>
                        </div>
                        <span className="font-bold text-slate-600 shrink-0">{member.currentScore.goalCompletionRate}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-2 text-center font-bold text-indigo-500">{member.currentScore.consistencyScore}%</td>
                    <td className="py-3.5 px-2 text-center font-bold text-amber-500">{member.currentScore.timelinessScore}%</td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="font-black text-sm text-teal-600">{member.currentScore.performanceIndex}%</span>
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation(); // prevent row selection when clicking rate button
                          handleOpenRatingModal(member.id, member.name, member.currentScore as any);
                        }}
                        className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 font-bold hover:bg-indigo-100 transition"
                      >
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span>{member.currentScore.managerRating ? `${member.currentScore.managerRating.toFixed(1)}/5` : 'Rate'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. PERFORMANCE CHARTS & RISK INTELLIGENCE PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Performance comparison chart */}
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs md:col-span-2">
          <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-4">Team Performance Comparative Index</h4>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-900" />
                <XAxis dataKey="name" className="text-[10px] text-slate-400" />
                <YAxis className="text-[10px] text-slate-400" />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="Goal Completion" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Consistency" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Timeliness" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Performance Index" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Performance intelligence summary alerts */}
        <div className="bg-gradient-to-br from-indigo-500/5 to-teal-500/5 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
              <Brain className="h-5.5 w-5.5 text-indigo-500 animate-pulse-subtle" />
              <div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-white">Active AI Team Diagnostics</h4>
                <p className="text-[10px] text-slate-500">Continuous scans of crew output consistency, effort, and blockers</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {teamAiIntelligence.alerts.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 bg-white rounded-xl border border-slate-100">
                  All team members currently operational without significant delivery bottlenecks.
                </div>
              ) : (
                teamAiIntelligence.alerts.map((alert, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-lg border text-xs flex gap-2.5 ${
                      alert.type === 'danger' ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900 dark:text-rose-350' :
                      alert.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-350' :
                      alert.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-350' :
                      'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/20 dark:border-indigo-900 dark:text-indigo-350'
                    }`}
                  >
                    <Brain className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-[11px]">{alert.text}</span>
                      <p className="mt-0.5 opacity-90">{alert.details}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-[10px] text-slate-400">
            <span>Confidence Index average: 92%</span>
            <button className="text-indigo-500 font-bold hover:underline">Verify HR diagnostics</button>
          </div>
        </div>

      </div>

      {/* DETAILED GOALS INSPECTOR FOR SELECTED EMPLOYEE */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
        <h4 className="font-bold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-900 pb-3 flex justify-between items-center">
          <span>Active Goals & Milestones Inspector: <strong>{selectedEmp.name}</strong></span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-900">
            {selectedEmp.designation} ({selectedEmp.grade})
          </span>
        </h4>
        
        {selectedEmpGoals.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">No active goals registered for this employee in July 2026.</div>
        ) : (
          <div className="space-y-4">
            {selectedEmpGoals.map((goal) => (
              <div 
                key={goal.id} 
                className="p-4 rounded-xl border border-slate-150 dark:border-slate-855 bg-slate-50/50 dark:bg-slate-900/30 space-y-3"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      goal.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400' :
                      'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400'
                    }`}>
                      {goal.status}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded ml-2">
                      {goal.category}
                    </span>
                    <h5 className="font-bold text-xs text-slate-800 dark:text-white mt-1.5">{goal.title}</h5>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-450 block font-semibold">Weight: {goal.weightage}%</span>
                    <span className="text-xs font-black text-teal-650 dark:text-teal-400">{goal.progress}% progress</span>
                  </div>
                </div>
                
                <p className="text-[11px] text-slate-600 dark:text-slate-350">{goal.description}</p>
                
                <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-200/50 dark:border-slate-850/50 text-[11px] space-y-1 text-slate-650 dark:text-slate-350">
                  <div><strong>Target Output:</strong> {goal.expectedOutput}</div>
                  {goal.dependencies.length > 0 && (
                    <div className="text-rose-600 dark:text-rose-400"><strong>Dependencies:</strong> {goal.dependencies.join(', ')}</div>
                  )}
                  {goal.managerComment && (
                    <div className="text-indigo-650 dark:text-indigo-400"><strong>Manager Comment:</strong> "{goal.managerComment}"</div>
                  )}
                </div>

                {/* Sub milestones checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                  {selectedEmpMilestones
                    .filter(m => m.goalId === goal.id)
                    .map(m => (
                      <div 
                        key={m.id} 
                        className={`p-2.5 rounded-lg border text-[11px] space-y-1 ${
                          m.isBlocked ? 'bg-rose-500/5 border-rose-300 dark:border-rose-900/50' :
                          m.completionPercentage === 100 ? 'bg-emerald-500/5 border-emerald-300 dark:border-emerald-900/50' :
                          'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800/80'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[9px] font-bold text-slate-450 uppercase">
                          <span>Week {m.weekNumber}</span>
                          <span className={`font-bold ${m.isBlocked ? 'text-rose-500' : m.completionPercentage === 100 ? 'text-emerald-500' : 'text-slate-500'}`}>
                            {m.isBlocked ? 'Blocked' : `${m.completionPercentage}%`}
                          </span>
                        </div>
                        <h6 className="font-semibold line-clamp-1 text-slate-800 dark:text-slate-250">{m.task}</h6>
                        {m.remarks && <p className="text-[10px] text-slate-450 italic line-clamp-1">"{m.remarks}"</p>}
                        <div className="flex justify-between items-center text-[9px] text-slate-400 border-t border-slate-100 dark:border-slate-800/50 pt-1 mt-1">
                          <span>Due: {m.dueDate}</span>
                          <span>Effort: {m.actualEffort || '0 hrs'}</span>
                        </div>
                      </div>
                    ))}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. MODAL: COMMENT OR DISCUSS MODAL (FOR GOAL SUBMISSIONS) */}
      {isCommentModalOpen && selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-2xl w-full max-w-md">
            
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900 rounded-t-2xl">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <MessageSquare className="h-4.5 w-4.5 text-indigo-500" />
                <span>Confirm Goal {approvalAction}al Comments</span>
              </h3>
              <button onClick={() => { setIsCommentModalOpen(false); setSelectedGoal(null); }} className="text-slate-400">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleProcessGoalApproval} className="p-5 space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-indigo-600 block uppercase">Reviewing Goal:</span>
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">{selectedGoal.title}</span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-500">Provide Feedback Comment</label>
                <textarea 
                  placeholder={`Write comments regarding the ${approvalAction}...`} 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={4}
                  className="w-full p-2 text-xs border border-slate-250 dark:border-slate-850 bg-transparent rounded-lg focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>

              <button 
                type="submit" 
                className={`w-full py-2 text-white rounded-lg text-xs font-semibold shadow transition ${
                  approvalAction === 'Approve' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                Confirm and Send Alert
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODAL: RATING SCORE SELECTION */}
      {isRatingModalOpen && selectedScore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-2xl w-full max-w-sm">
            
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900 rounded-t-2xl">
              <h3 className="font-bold text-sm">Assign Performance Rating</h3>
              <button onClick={() => { setIsRatingModalOpen(false); setSelectedScore(null); }} className="text-slate-400">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRating} className="p-5 space-y-4 text-center">
              <div>
                <span className="text-[10px] text-slate-450 block font-bold uppercase">{selectedScore.score.month} Performance Review</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block mt-1">{selectedScore.name}</span>
                <span className="text-xs text-slate-500 block">Current Completion Level: {selectedScore.score.goalCompletionRate}%</span>
              </div>

              {/* Stars selection */}
              <div className="flex justify-center gap-1.5 py-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star}
                    type="button" 
                    onClick={() => setRatingStars(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition"
                  >
                    <Star className={`h-8 w-8 ${star <= ratingStars ? 'fill-current' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-555 text-left leading-relaxed">
                Rating Amit Sharma: **{ratingStars}/5 stars** multiplies into a composite **{(ratingStars / 5 * 100).toFixed(0)}%** manager factor, representing 30% of the overall Performance Index.
              </div>

              <button 
                type="submit" 
                className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-500 shadow"
              >
                Submit Performance Rating
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
