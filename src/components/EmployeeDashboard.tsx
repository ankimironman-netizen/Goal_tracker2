import React, { useState, useEffect } from 'react';
import { 
  Target, 
  TrendingUp, 
  Upload, 
  Award, 
  Plus, 
  Brain, 
  Trash2, 
  CheckCircle, 
  Clock, 
  Sparkles, 
  X,
  Link as LinkIcon
} from 'lucide-react';

import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import type { Goal, Milestone, Evidence, PerformanceScore, User } from '../types';
import { dbService } from '../services/db';
import { aiService } from '../services/ai';

interface EmployeeDashboardProps {
  currentUser: User;
  triggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
  openAISidebar: () => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ 
  currentUser, 
  triggerNotification,
  openAISidebar: _openAISidebar
}) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [scores, setScores] = useState<PerformanceScore[]>([]);
  
  // Modals state
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);

  // Goal Form State
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalOutput, setGoalOutput] = useState('');
  const [goalPriority, setGoalPriority] = useState<Goal['priority']>('Medium');
  const [goalCategory, setGoalCategory] = useState<Goal['category']>('Operations');
  const [goalWeight, setGoalWeight] = useState(25);
  const [goalRisk, setGoalRisk] = useState<Goal['riskLevel']>('Low');
  const [goalDeps, setGoalDeps] = useState<string>('');

  // AI Validation results state in Goal Form
  const [smartValidation, setSmartValidation] = useState<any>(null);

  // File Upload Mock State
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<'pdf' | 'excel' | 'word' | 'image' | 'email'>('pdf');
  const [fileSize, setFileSize] = useState('1.5 MB');

  // Active filter tab
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'kanban' | 'timeline' | 'recs'>('list');

  const loadData = () => {
    const allGoals = dbService.getGoals(currentUser.id);
    const allMilestones = dbService.getMilestones();
    const employeeMilestones = allMilestones.filter(m => allGoals.some(g => g.id === m.goalId));
    
    setGoals(allGoals);
    setMilestones(employeeMilestones);
    setScores(dbService.getPerformanceScores(currentUser.id));
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // SMART Auditor Validator Trigger
  useEffect(() => {
    if (goalTitle || goalDesc || goalOutput) {
      const result = aiService.validateGoal(goalTitle, goalDesc, goalOutput);
      setSmartValidation(result);
    } else {
      setSmartValidation(null);
    }
  }, [goalTitle, goalDesc, goalOutput]);

  const handleApplyAISuggestions = () => {
    if (smartValidation) {
      setGoalTitle(smartValidation.suggestedTitle);
      setGoalDesc(smartValidation.suggestedDescription);
      setGoalOutput(smartValidation.suggestedOutput);
      triggerNotification('AI Suggestions Applied', 'Goal has been rewritten to conform to SMART standards.', 'success');
    }
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    // Check weightages sum
    const currentWeightSum = goals.reduce((acc, curr) => acc + curr.weightage, 0);
    if (currentWeightSum + goalWeight > 100) {
      alert(`Warning: Total monthly weightage cannot exceed 100%. Current sum: ${currentWeightSum}%. Added weight: ${goalWeight}%.`);
      return;
    }

    const newGoalId = `goal-${Date.now()}`;
    const newGoal: Goal = {
      id: newGoalId,
      employeeId: currentUser.id,
      title: goalTitle,
      description: goalDesc,
      expectedOutput: goalOutput,
      priority: goalPriority,
      category: goalCategory,
      targetDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // ~25 days due
      weightage: goalWeight,
      expectedDeliverables: 'Operations proof logs, technical reports.',
      riskLevel: goalRisk,
      dependencies: goalDeps ? goalDeps.split(',').map(d => d.trim()) : [],
      status: 'Pending Approval', // submitted for manager review
      month: '2026-07',
      progress: 0
    };

    dbService.saveGoal(newGoal, currentUser);
    
    // Create corresponding 4 week milestones automatically
    for (let wk = 1; wk <= 4; wk++) {
      const milestone: Milestone = {
        id: `m-${newGoalId}-${wk}`,
        goalId: newGoalId,
        weekNumber: wk as any,
        task: `Execute Week ${wk} tasks for: ${goalTitle.substring(0, 20)}...`,
        description: `Deliver weekly milestones and upload verification logs.`,
        dueDate: new Date(Date.now() + wk * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        estimatedEffort: '10 hrs',
        actualEffort: '0 hrs',
        completionPercentage: 0,
        remarks: '',
        isBlocked: false
      };
      dbService.saveMilestone(milestone, currentUser);
    }

    triggerNotification(
      'Goal Created & Submitted',
      `Monthly goal "${goalTitle}" has been queued for Reporting Officer approval.`,
      'info'
    );

    // Reset Form
    setGoalTitle('');
    setGoalDesc('');
    setGoalOutput('');
    setGoalDeps('');
    setIsGoalModalOpen(false);
    loadData();
  };

  const handleDeleteGoal = (goalId: string) => {
    if (window.confirm('Delete this goal and all weekly milestones?')) {
      dbService.deleteGoal(goalId, currentUser);
      triggerNotification('Goal Deleted', 'The goal and weekly milestones have been deleted.', 'warning');
      loadData();
    }
  };

  // Milestone check-in updates
  const handleUpdateMilestone = (milestone: Milestone, completion: number, actual: string, remarks: string, isBlocked: boolean, blockReason?: string) => {
    const updated: Milestone = {
      ...milestone,
      completionPercentage: Number(completion),
      actualEffort: actual,
      remarks,
      isBlocked,
      blockReason: isBlocked ? blockReason : ''
    };
    dbService.saveMilestone(updated, currentUser);
    triggerNotification('Milestone Updated', `Week ${milestone.weekNumber} progress successfully saved.`, 'success');
    loadData();
  };

  // Upload Evidence Handler
  const handleOpenEvidenceUpload = (m: Milestone) => {
    setSelectedMilestone(m);
    setIsEvidenceModalOpen(true);
  };

  const handleUploadEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName || !selectedMilestone) return;

    const newEvidence: Evidence = {
      id: `ev-${Date.now()}`,
      goalId: selectedMilestone.goalId,
      milestoneId: selectedMilestone.id,
      title: fileName,
      fileType,
      fileName: `${fileName.replace(/\s+/g, '_')}.${fileType === 'excel' ? 'xlsx' : fileType === 'image' ? 'jpg' : fileType === 'word' ? 'docx' : 'pdf'}`,
      fileSize,
      uploadDate: new Date().toISOString().split('T')[0],
      fileUrl: '#'
    };

    dbService.addEvidence(newEvidence, currentUser);
    
    // Automatically trigger milestone update
    triggerNotification('Evidence Attached', `File "${newEvidence.fileName}" has been linked to milestone.`, 'success');
    
    setFileName('');
    setIsEvidenceModalOpen(false);
    setSelectedMilestone(null);
    loadData();
  };

  // Accept recommended KPI
  const handleAcceptRecommendation = (rec: any) => {
    setGoalTitle(rec.title);
    setGoalDesc(rec.description);
    setGoalOutput(rec.expectedOutput);
    setGoalCategory(rec.category);
    setGoalPriority(rec.priority);
    setGoalWeight(rec.weightage);
    setGoalRisk(rec.riskLevel);
    setIsGoalModalOpen(true);
    triggerNotification('KPI Selected', 'Recommended KPI imported to goal creation workspace. Review SMART indicators.', 'info');
  };

  // Score rollup indicators for current month
  const activeMonthScore = scores.find(s => s.month === '2026-07') || {
    monthlyScore: 0,
    goalCompletionRate: 0,
    consistencyScore: 0,
    timelinessScore: 0,
    qualityScore: 0,
    performanceIndex: 0,
    aiConfidenceScore: 0
  };

  const trendData = scores.map(s => ({
    name: s.month === '2026-05' ? 'May' : s.month === '2026-06' ? 'June' : 'July',
    Index: s.performanceIndex,
    Completion: s.goalCompletionRate,
    Consistency: s.consistencyScore
  }));

  const radarData = [
    { subject: 'Completion', A: activeMonthScore.goalCompletionRate, fullMark: 100 },
    { subject: 'Consistency', A: activeMonthScore.consistencyScore, fullMark: 100 },
    { subject: 'Timeliness', A: activeMonthScore.timelinessScore, fullMark: 100 },
    { subject: 'Quality', A: activeMonthScore.qualityScore, fullMark: 100 },
    { subject: 'AI Confidence', A: activeMonthScore.aiConfidenceScore, fullMark: 100 },
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. SCORE METRICS PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Performance Index</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">{activeMonthScore.performanceIndex}%</h3>
            <span className="text-[10px] text-teal-600 dark:text-teal-400 font-bold block mt-1 flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" /> Rollup Analytics
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Award className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Monthly Completion</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">{activeMonthScore.goalCompletionRate}%</h3>
            <div className="w-24 bg-slate-100 dark:bg-slate-900 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${activeMonthScore.goalCompletionRate}%` }}></div>
            </div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Target className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Consistency Index</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">{activeMonthScore.consistencyScore}%</h3>
            <span className="text-[10px] text-slate-400 block mt-1">Std Deviation of effort</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Timeliness (On-Time)</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">{activeMonthScore.timelinessScore}%</h3>
            <span className="text-[10px] text-teal-600 font-bold block mt-1">Zero dependency penalty</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 2. ANALYTICS CHARTS SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Performance Trend Area Chart */}
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs md:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Performance Score Index Trend</h4>
            <span className="text-xs text-slate-450 dark:text-slate-400">Quarter View</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorIndex" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-900" />
                <XAxis dataKey="name" className="text-[10px] text-slate-400" />
                <YAxis domain={[50, 100]} className="text-[10px] text-slate-400" />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="Index" stroke="#14b8a6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIndex)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Performance Dimensions */}
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <h4 className="font-bold text-sm text-slate-800 dark:text-white">KPI Dimensions Analysis</h4>
          <div className="h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid className="stroke-slate-200 dark:stroke-slate-900" />
                <PolarAngleAxis dataKey="subject" className="text-[9px] text-slate-500 fill-slate-500 dark:fill-slate-400" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} className="text-[9px]" />
                <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
              </RadarChart>

            </ResponsiveContainer>
          </div>
          <span className="text-[10px] text-center text-slate-450 dark:text-slate-400">
            Powered by CPIP Performance Intelligence Model
          </span>
        </div>
      </div>

      {/* 3. SUB-MENU TABS FOR WORKSPACE */}
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-850">
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveSubTab('list')}
            className={`pb-3 text-xs font-bold transition ${activeSubTab === 'list' ? 'text-teal-600 border-b-2 border-teal-500' : 'text-slate-500'}`}
          >
            Monthly Goals ({goals.length})
          </button>
          <button 
            onClick={() => setActiveSubTab('kanban')}
            className={`pb-3 text-xs font-bold transition ${activeSubTab === 'kanban' ? 'text-teal-600 border-b-2 border-teal-500' : 'text-slate-500'}`}
          >
            Weekly Kanban
          </button>
          <button 
            onClick={() => setActiveSubTab('timeline')}
            className={`pb-3 text-xs font-bold transition ${activeSubTab === 'timeline' ? 'text-teal-600 border-b-2 border-teal-500' : 'text-slate-500'}`}
          >
            Activity Timeline
          </button>
          <button 
            onClick={() => setActiveSubTab('recs')}
            className={`pb-3 text-xs font-bold transition flex items-center gap-1 ${activeSubTab === 'recs' ? 'text-teal-600 border-b-2 border-teal-500' : 'text-slate-500'}`}
          >
            <Brain className="h-3.5 w-3.5 text-indigo-500 animate-pulse-subtle" />
            <span>AI Recommended KPIs</span>
          </button>
        </div>

        <button 
          onClick={() => setIsGoalModalOpen(true)}
          className="mb-2 flex items-center gap-1.5 px-3.5 py-1.8 rounded-xl text-xs font-semibold bg-teal-600 text-white shadow-xs hover:bg-teal-500 transition"
        >
          <Plus className="h-4 w-4" />
          <span>Setup Monthly Goal</span>
        </button>
      </div>

      {/* 4. WORKSPACE TAB CONTENTS */}
      <div className="space-y-4">
        
        {/* TAB 1: GOALS LIST */}
        {activeSubTab === 'list' && (
          <div className="space-y-4">
            {goals.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
                No monthly goals defined. Click "Setup Monthly Goal" to create your first goal.
              </div>
            ) : (
              goals.map((goal) => (
                <div 
                  key={goal.id} 
                  className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-5 hover:shadow-md transition"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          goal.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400' :
                          goal.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400' :
                          'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400'
                        }`}>
                          {goal.status}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded">
                          {goal.category}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          goal.priority === 'Critical' ? 'bg-rose-100 text-rose-800' :
                          goal.priority === 'High' ? 'bg-amber-100 text-amber-800' :
                          'bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-400'
                        }`}>
                          {goal.priority} Priority
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Weightage: <strong>{goal.weightage}%</strong>
                        </span>
                      </div>
                      
                      <h4 className="text-md font-bold text-slate-800 dark:text-white">{goal.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-350">{goal.description}</p>
                      
                      <div className="text-xs text-slate-500 dark:text-slate-400 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-900">
                        <div><strong>Target Output:</strong> {goal.expectedOutput}</div>
                        <div><strong>Risk Factor:</strong> {goal.riskLevel}</div>
                        {goal.dependencies.length > 0 && (
                          <div className="md:col-span-2 text-rose-600 dark:text-rose-400 font-medium">
                            <strong>Dependencies:</strong> {goal.dependencies.join(', ')}
                          </div>
                        )}
                        {goal.managerComment && (
                          <div className="md:col-span-2 text-indigo-600 dark:text-indigo-400 border-t border-slate-100 dark:border-slate-900 mt-1.5 pt-1.5">
                            <strong>Manager Review:</strong> "{goal.managerComment}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress details */}
                    <div className="flex flex-row md:flex-col items-center justify-between md:items-end gap-3 min-w-44 self-stretch md:self-auto border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">Progress Rollup</span>
                        <span className="text-lg font-black text-teal-600">{goal.progress}%</span>
                      </div>
                      <div className="w-24 bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
                        <div className="bg-teal-500 h-full rounded-full" style={{ width: `${goal.progress}%` }}></div>
                      </div>

                      {goal.status === 'Draft' && (
                        <button 
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="p-2 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          title="Delete Goal"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sub-Milestones checklist summary */}
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-900">
                    <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-3">Weekly Milestones</h5>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      {milestones
                        .filter(m => m.goalId === goal.id)
                        .map(m => (
                          <div 
                            key={m.id} 
                            className={`p-3 rounded-xl border text-xs relative ${
                              m.isBlocked ? 'bg-rose-500/5 border-rose-300 dark:border-rose-900/50' : 
                              m.completionPercentage === 100 ? 'bg-emerald-500/5 border-emerald-300 dark:border-emerald-900/50' : 
                              'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="font-bold text-[10px] text-slate-500 uppercase">Week {m.weekNumber}</span>
                              <span className={`font-bold ${m.isBlocked ? 'text-rose-500' : m.completionPercentage === 100 ? 'text-emerald-500' : 'text-slate-500'}`}>
                                {m.isBlocked ? 'Blocked' : `${m.completionPercentage}%`}
                              </span>
                            </div>
                            <h6 className="font-semibold line-clamp-1 text-slate-800 dark:text-slate-200">{m.task}</h6>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">{m.dueDate}</p>
                            
                            <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 dark:border-slate-900/50">
                              <span className="text-[10px] text-slate-400">{m.actualEffort || '0 hrs'} spent</span>
                              
                              <div className="flex items-center gap-1.5">
                                {m.evidenceId ? (
                                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 text-[10px]" title="Evidence Attached">
                                    <CheckCircle className="h-3 w-3" /> Proof
                                  </span>
                                ) : (
                                  <button 
                                    onClick={() => handleOpenEvidenceUpload(m)}
                                    className="text-[10px] text-indigo-600 dark:text-indigo-400 flex items-center gap-0.5 hover:underline"
                                  >
                                    <Upload className="h-3 w-3" /> Upload
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: KANBAN BOARD */}
        {activeSubTab === 'kanban' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Week Columns */}
            {[1, 2, 3, 4].map((week) => {
              const weekMilestones = milestones.filter(m => m.weekNumber === week);
              return (
                <div key={week} className="bg-slate-150 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-900 flex flex-col min-h-96">
                  <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-900 pb-2 mb-3">
                    Week {week} Milestones ({weekMilestones.length})
                  </h4>
                  
                  <div className="flex-1 space-y-3 overflow-y-auto">
                    {weekMilestones.length === 0 ? (
                      <div className="text-center text-xs text-slate-400 py-6">No milestones scheduled.</div>
                    ) : (
                      weekMilestones.map((m) => {
                        const parentGoal = goals.find(g => g.id === m.goalId);
                        return (
                          <div 
                            key={m.id}
                            className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
                          >
                            <div>
                              <span className="text-[9px] font-bold text-indigo-500 block uppercase truncate">
                                {parentGoal?.title}
                              </span>
                              <h5 className="font-bold text-xs text-slate-850 dark:text-slate-100 mt-0.5">{m.task}</h5>
                              <p className="text-[10px] text-slate-500 mt-1">{m.description}</p>
                            </div>

                            {/* Slider & updates */}
                            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/50 pt-2">
                              <div className="flex justify-between text-[10px]">
                                <span className="text-slate-450">Completion</span>
                                <span className="font-bold">{m.completionPercentage}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                step="25"
                                value={m.completionPercentage} 
                                onChange={(e) => handleUpdateMilestone(
                                  m, 
                                  Number(e.target.value), 
                                  m.actualEffort || '10 hrs', 
                                  m.remarks, 
                                  m.isBlocked, 
                                  m.blockReason
                                )}
                                className="w-full accent-teal-500 h-1 bg-slate-100 rounded-lg cursor-pointer"
                              />

                              <div className="flex justify-between items-center gap-1">
                                <label className="text-[9px] text-slate-450">Effort:</label>
                                <input 
                                  type="text" 
                                  placeholder="e.g. 10 hrs"
                                  value={m.actualEffort}
                                  onChange={(e) => handleUpdateMilestone(m, m.completionPercentage, e.target.value, m.remarks, m.isBlocked, m.blockReason)}
                                  className="w-16 text-[9px] p-0.5 border border-slate-200 dark:border-slate-800 rounded bg-transparent text-right"
                                />
                              </div>

                              <div className="flex items-center gap-1.5">
                                <input 
                                  type="checkbox" 
                                  id={`chk-${m.id}`}
                                  checked={m.isBlocked}
                                  onChange={(e) => handleUpdateMilestone(
                                    m, 
                                    m.completionPercentage, 
                                    m.actualEffort, 
                                    m.remarks, 
                                    e.target.checked, 
                                    e.target.checked ? 'IT validation pending' : ''
                                  )}
                                  className="rounded text-rose-500 focus:ring-rose-500 h-3 w-3"
                                />
                                <label htmlFor={`chk-${m.id}`} className="text-[10px] text-rose-600 font-bold cursor-pointer select-none">
                                  Flag Blocked
                                </label>
                              </div>

                              {m.isBlocked && (
                        <input 
                                  type="text"
                                  placeholder="Reason..."
                                  value={m.blockReason || ''}
                                  onChange={(e) => handleUpdateMilestone(m, m.completionPercentage, m.actualEffort, m.remarks, m.isBlocked, e.target.value)}
                                  className="w-full text-[9px] p-1 border border-rose-200 rounded bg-rose-50/50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-350 mb-2"
                                />
                              )}

                              <div className="flex items-center gap-1">
                                <label className="text-[9px] text-slate-450 shrink-0">Notes:</label>
                                <input 
                                  type="text" 
                                  placeholder="Weekly status notes..."
                                  value={m.remarks || ''}
                                  onChange={(e) => handleUpdateMilestone(m, m.completionPercentage, m.actualEffort, e.target.value, m.isBlocked, m.blockReason)}
                                  className="w-full text-[9px] p-1 border border-slate-200 dark:border-slate-800 rounded bg-transparent text-slate-800 dark:text-slate-200"
                                />
                              </div>
                            </div>

                            <div className="flex justify-between items-center text-[10px] border-t border-slate-100 dark:border-slate-800/50 pt-2 text-slate-400">
                              <span>Due: {m.dueDate}</span>
                              {m.evidenceId ? (
                                <span className="text-emerald-500 font-semibold flex items-center gap-0.5">
                                  <CheckCircle className="h-3 w-3" /> Uploaded
                                </span>
                              ) : (
                                <button 
                                  onClick={() => handleOpenEvidenceUpload(m)}
                                  className="text-indigo-500 font-semibold hover:underline"
                                >
                                  Add Proof
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: TIMELINE VIEW */}
        {activeSubTab === 'timeline' && (
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-4">Milestone Progress & Audit Timeline</h4>
            <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-6">
              {milestones
                .filter(m => m.completionPercentage > 0)
                .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
                .map((m) => {
                  const parentGoal = goals.find(g => g.id === m.goalId);
                  return (
                    <div key={m.id} className="relative pl-6">

                      {/* Timeline Dot */}
                      <span className={`absolute -left-2.5 top-1.5 h-4 w-4 rounded-full border-2 border-white dark:border-slate-950 ${
                        m.completionPercentage === 100 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}></span>
                      
                      <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-900 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase">{m.dueDate}</span>
                            <h5 className="font-bold text-slate-800 dark:text-slate-100 mt-0.5">{m.task}</h5>
                          </div>
                          <span className={`px-2 py-0.5 rounded font-bold ${
                            m.completionPercentage === 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {m.completionPercentage}%
                          </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Goal Alignment: "{parentGoal?.title}"</p>
                        {m.remarks && (
                          <div className="mt-2 p-2 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded italic text-slate-600 dark:text-slate-350">
                            "{m.remarks}"
                          </div>
                        )}
                        {m.evidenceId && (
                          <div className="mt-2 text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                            <LinkIcon className="h-3.5 w-3.5" />
                            <span>Linked Audit Evidence Attached</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* TAB 4: AI RECOMMENDED KPIS */}
        {activeSubTab === 'recs' && (
          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-850">
              <Brain className="h-6 w-6 text-indigo-500" />
              <div>
                <h4 className="font-bold text-sm">AI KPI Recommendation Engine</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400">Based on designation senior engineer, Operations department and historical excellent performance.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiService.recommendKPIs(currentUser.department, currentUser.designation).map((rec, idx) => (
                <div 
                  key={idx} 
                  className="bg-slate-50 dark:bg-slate-900/50 border border-slate-150 dark:border-slate-850 rounded-xl p-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 uppercase">
                        {rec.category} &bull; {rec.priority} Priority
                      </span>
                      <span className="text-xs font-bold text-slate-500">Weight: {rec.weightage}%</span>
                    </div>
                    <h5 className="font-bold text-sm text-slate-850 dark:text-white">{rec.title}</h5>
                    <p className="text-xs text-slate-600 dark:text-slate-350">{rec.description}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-950 p-2 rounded.md border border-slate-100 dark:border-slate-900">
                      <strong>Expected Output:</strong> "{rec.expectedOutput}"
                    </p>
                  </div>

                  <button 
                    onClick={() => handleAcceptRecommendation(rec)}
                    className="mt-4 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Import to Goal Workspace</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* 5. GOAL CREATION WIZARD (WITH SMART AUDITOR PANEL) */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
            
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" />
                <span>Configure Monthly Performance Goal</span>
              </h3>
              <button onClick={() => setIsGoalModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
              
              {/* Form Side */}
              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500">Goal Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Optimize Rig Sagar Samrat Yields" 
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:ring-1 focus:ring-teal-500"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500">Description</label>
                  <textarea 
                    placeholder="Describe operations details..." 
                    value={goalDesc}
                    onChange={(e) => setGoalDesc(e.target.value)}
                    rows={3}
                    className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500">Expected Outputs / Metrics</label>
                  <input 
                    type="text" 
                    placeholder="e.g. daily yields 12000 barrels" 
                    value={goalOutput}
                    onChange={(e) => setGoalOutput(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:ring-1 focus:ring-teal-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-500">Weightage (%)</label>
                    <input 
                      type="number" 
                      min="10" 
                      max="100" 
                      value={goalWeight}
                      onChange={(e) => setGoalWeight(Number(e.target.value))}
                      className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:ring-1 focus:ring-teal-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-500">Priority</label>
                    <select 
                      value={goalPriority} 
                      onChange={(e: any) => setGoalPriority(e.target.value)}
                      className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-slate-900 rounded-lg text-slate-300"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-500">Category</label>
                    <select 
                      value={goalCategory} 
                      onChange={(e: any) => setGoalCategory(e.target.value)}
                      className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-slate-900 rounded-lg text-slate-300"
                    >
                      <option>Operations</option>
                      <option>Safety</option>
                      <option>Compliance</option>
                      <option>Finance</option>
                      <option>Procurement</option>
                      <option>Innovation</option>
                      <option>HR</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-500">Risk Level</label>
                    <select 
                      value={goalRisk} 
                      onChange={(e: any) => setGoalRisk(e.target.value)}
                      className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-slate-900 rounded-lg text-slate-300"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500">Dependencies (comma separated)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. IT Infrastructure team, Procurement Department" 
                    value={goalDeps}
                    onChange={(e) => setGoalDeps(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg"
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full py-2.5 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-500 shadow-md"
                >
                  Submit for Officer Approval
                </button>
              </form>

              {/* AI SMART Auditor Suggestions Panel */}
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                    <Brain className="h-5.5 w-5.5 animate-pulse-subtle" />
                    <h4 className="font-bold text-xs uppercase tracking-wide">AI SMART Goal Auditor</h4>
                  </div>
                  
                  {smartValidation ? (
                    <div className="space-y-3 text-xs">
                      {/* SMART Criteria Tags */}
                      <div className="grid grid-cols-5 gap-1 text-center font-bold text-[8px]">
                        <span className={`p-1 rounded ${smartValidation.criteria.specific ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>S</span>
                        <span className={`p-1 rounded ${smartValidation.criteria.measurable ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>M</span>
                        <span className={`p-1 rounded ${smartValidation.criteria.achievable ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>A</span>
                        <span className={`p-1 rounded ${smartValidation.criteria.relevant ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>R</span>
                        <span className={`p-1 rounded ${smartValidation.criteria.timeBound ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>T</span>
                      </div>

                      <div className="p-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-800">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-450">SMART Audit Score</span>
                          <span className={`font-black text-sm ${smartValidation.score >= 80 ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {smartValidation.score}/100
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-350">{smartValidation.feedback}</p>
                      </div>

                      {!smartValidation.isSMART && (
                        <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                          <span className="font-bold text-slate-500 flex items-center gap-1">
                            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                            <span>Recommended SMART Rephrasing</span>
                          </span>
                          <div className="p-2.5 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-lg border border-indigo-100/50 dark:border-indigo-900/50 text-[11px] space-y-1 text-slate-700 dark:text-slate-300">
                            <div><strong>Title:</strong> {smartValidation.suggestedTitle}</div>
                            <div><strong>Desc:</strong> {smartValidation.suggestedDescription}</div>
                            <div><strong>Output:</strong> {smartValidation.suggestedOutput}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Type details into the goal setup form to run the real-time AI SMART Auditor audits.
                    </div>
                  )}
                </div>

                {smartValidation && !smartValidation.isSMART && (
                  <button 
                    type="button"
                    onClick={handleApplyAISuggestions}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition shadow"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Apply AI Optimized Formats</span>
                  </button>
                )}
              </div>

            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end">
              <button 
                type="button" 
                onClick={() => setIsGoalModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 6. EVIDENCE UPLOAD MOCK MODAL */}
      {isEvidenceModalOpen && selectedMilestone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md">
            
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900 rounded-t-2xl">
              <h3 className="font-bold text-sm">Upload Supporting Audit Evidence</h3>
              <button onClick={() => { setIsEvidenceModalOpen(false); setSelectedMilestone(null); }} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUploadEvidence} className="p-5 space-y-4">
              <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-200/50 text-[11px] text-indigo-700 dark:text-indigo-300">
                <strong>Linking to Milestone:</strong> "{selectedMilestone.task}"
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-500">Document Label</label>
                <input 
                  type="text" 
                  placeholder="e.g. Rig Deluge Flow calibration log" 
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:ring-1 focus:ring-teal-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500">File Format</label>
                  <select 
                    value={fileType}
                    onChange={(e: any) => setFileType(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-slate-900 rounded-lg text-slate-350"
                  >
                    <option value="pdf">PDF Document</option>
                    <option value="excel">Excel Sheet</option>
                    <option value="word">Word Document</option>
                    <option value="image">Inspection Photo</option>
                    <option value="email">Signed Email Chain</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500">Mock File Size</label>
                  <input 
                    type="text" 
                    value={fileSize}
                    onChange={(e) => setFileSize(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-2 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-500 shadow"
              >
                Attach Evidence Document
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
