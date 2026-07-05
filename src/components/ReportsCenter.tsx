import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar,
  Paperclip,
  Brain
} from 'lucide-react';
import type { User, Goal, Milestone, Evidence } from '../types';
import { dbService } from '../services/db';
import { aiService } from '../services/ai';

interface ReportsCenterProps {
  currentUser: User;
  triggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const ReportsCenter: React.FC<ReportsCenterProps> = ({ currentUser: _currentUser, triggerNotification }) => {
  const [selectedReport, setSelectedReport] = useState<string>('appraisal');
  const [goals, setGoals] = useState<Goal[]>([]);

  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [appraisalDraft, setAppraisalDraft] = useState<any>(null);

  useEffect(() => {
    // Seed initial data
    const allGoals = dbService.getGoals();
    const employeeGoals = allGoals.filter(g => g.employeeId === 'emp-001');
    const allMilestones = dbService.getMilestones();
    const employeeMilestones = allMilestones.filter(m => employeeGoals.some(g => g.id === m.goalId));
    
    setGoals(employeeGoals);
    setMilestones(employeeMilestones);
    setEvidence(dbService.getEvidence());

    // Generate appraisal draft
    const score = dbService.getPerformanceScores('emp-001').find(s => s.month === '2026-07') || {
      performanceIndex: 82, goalCompletionRate: 50, consistencyScore: 85, timelinessScore: 90, qualityScore: 80, aiConfidenceScore: 92, monthlyScore: 78
    };
    const draft = aiService.generateAppraisalDraft('Amit Sharma', employeeGoals, score as any);
    setAppraisalDraft(draft);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    triggerNotification(
      'Export In Progress', 
      `Generating report as ${format.toUpperCase()}. Your download will begin shortly.`, 
      'success'
    );

    let csvContent = "";
    let filename = "";
    const ext = format === 'pdf' ? 'pdf' : format === 'excel' ? 'xlsx' : 'csv';

    if (selectedReport === 'appraisal' && appraisalDraft) {
      filename = `CPIP_Appraisal_Draft_Amit_Sharma.${ext}`;
      csvContent = "data:text/csv;charset=utf-8,Category,Detail\n" +
        `Summary,"${appraisalDraft.summaryText.replace(/"/g, '""')}"\n` +
        `Suggested Rating,"${appraisalDraft.suggestedRating}"\n` +
        `Strengths,"${appraisalDraft.strengths.join('; ')}"\n` +
        `Achievements,"${appraisalDraft.achievements.map((a: string) => a.replace(/"/g, '""')).join('; ')}"\n` +
        `Contributions,"${appraisalDraft.contributions.join('; ')}"\n` +
        `Improvements,"${appraisalDraft.improvements.join('; ')}"\n` +
        `Training Suggestions,"${appraisalDraft.trainingSuggestions.join('; ')}"\n`;
    } else if (selectedReport === 'monthly') {
      filename = `CPIP_Monthly_Goals_Amit_Sharma.${ext}`;
      csvContent = "data:text/csv;charset=utf-8,Goal ID,Title,Category,Priority,Weightage,Progress,Expected Output\n" +
        goals.map(g => `"${g.id}","${g.title.replace(/"/g, '""')}","${g.category}","${g.priority}",${g.weightage},${g.progress}%,"${g.expectedOutput.replace(/"/g, '""')}"`).join("\n");
    } else if (selectedReport === 'evidence') {
      filename = `CPIP_Evidence_Logs_Amit_Sharma.${ext}`;
      csvContent = "data:text/csv;charset=utf-8,Evidence ID,Title,File Name,Type,Size,Upload Date\n" +
        evidence.map(e => `"${e.id}","${e.title.replace(/"/g, '""')}","${e.fileName}","${e.fileType}","${e.fileSize}","${e.uploadDate}"`).join("\n");
    }

    if (csvContent) {
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* REPORT CATEGORY SELECTOR */}
      <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap gap-3">
        <button 
          onClick={() => setSelectedReport('appraisal')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
            selectedReport === 'appraisal' ? 'bg-teal-650 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-350'
          }`}
        >
          <Brain className="h-4 w-4" />
          <span>AI Generated Appraisal</span>
        </button>

        <button 
          onClick={() => setSelectedReport('monthly')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
            selectedReport === 'monthly' ? 'bg-teal-650 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-350'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Monthly Performance Report</span>
        </button>

        <button 
          onClick={() => setSelectedReport('evidence')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
            selectedReport === 'evidence' ? 'bg-teal-650 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-350'
          }`}
        >
          <Paperclip className="h-4 w-4" />
          <span>Evidence Audit Logs</span>
        </button>
      </div>

      {/* REPORT CONTENT DRAWER CONTAINER */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        
        {/* Reports Utility Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-850 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
          <h4 className="font-bold text-sm text-slate-850 dark:text-white capitalize flex items-center gap-1.5">
            <FileText className="h-4.5 w-4.5 text-teal-600" />
            <span>Document Preview: {selectedReport.replace('-', ' ')}</span>
          </h4>
          
          <div className="flex gap-2 text-xs">
            <button 
              onClick={() => handleExport('pdf')}
              className="flex items-center gap-1 px-3 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 font-semibold"
            >
              <Download className="h-3.5 w-3.5" /> PDF
            </button>
            <button 
              onClick={() => handleExport('excel')}
              className="flex items-center gap-1 px-3 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 font-semibold"
            >
              <Download className="h-3.5 w-3.5" /> Excel
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-605 text-white hover:bg-indigo-500 rounded-lg font-semibold shadow-xs"
            >
              <Printer className="h-3.5 w-3.5" /> Print Report
            </button>
          </div>
        </div>

        {/* PRINT CONTAINER VIEWPORT */}
        <div className="p-8 max-w-4xl mx-auto space-y-6 text-slate-800 dark:text-slate-100 printable-area">
          
          {/* Company Banner Header */}
          <div className="border-b-4 border-teal-600 pb-4 flex justify-between items-end">
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confidential Enterprise Report</span>
              <h2 className="text-xl font-extrabold tracking-tight mt-0.5 text-slate-900 dark:text-white">Continuous Performance Intelligence</h2>
              <span className="text-xs text-slate-500 block">Oil and Natural Gas Corporation Limited (ONGC) &bull; Operations</span>
            </div>
            <div className="text-right text-xs text-slate-450 dark:text-slate-400">
              <div>Ref: CPIP-2026-JUL-001</div>
              <div>Date: July 02, 2026</div>
            </div>
          </div>

          {/* REPORT VIEW 1: AI GENERATED APPRAISAL */}
          {selectedReport === 'appraisal' && appraisalDraft && (
            <div className="space-y-6 text-xs leading-relaxed">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-150 dark:border-slate-850 flex gap-4">
                <Brain className="h-8 w-8 text-indigo-500 shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-1">AI Generated Year-End Appraisal Recommendation</h4>
                  <p className="text-slate-600 dark:text-slate-350">{appraisalDraft.summaryText}</p>
                </div>
              </div>

              {/* Grid sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-3">
                  <h5 className="font-bold text-xs text-emerald-650 uppercase tracking-wide border-b pb-1.5">Key Achievements</h5>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-650 dark:text-slate-350">
                    {appraisalDraft.achievements.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h5 className="font-bold text-xs text-indigo-650 uppercase tracking-wide border-b pb-1.5">Primary Contributions</h5>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-650 dark:text-slate-350">
                    {appraisalDraft.contributions.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="space-y-3">
                  <h5 className="font-bold text-xs text-teal-650 uppercase tracking-wide border-b pb-1.5">Core Strengths</h5>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-650 dark:text-slate-350">
                    {appraisalDraft.strengths.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h5 className="font-bold text-xs text-rose-650 uppercase tracking-wide border-b pb-1.5">Areas for Development</h5>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-650 dark:text-slate-350">
                    {appraisalDraft.improvements.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <h5 className="font-bold text-xs text-slate-500 uppercase tracking-wide border-b pb-1.5">Suggested Training Modules</h5>
                <div className="flex flex-wrap gap-2">
                  {appraisalDraft.trainingSuggestions.map((item: string, idx: number) => (
                    <span key={idx} className="bg-slate-100 dark:bg-slate-900 border px-3 py-1 rounded font-bold text-slate-650 dark:text-slate-300">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t flex justify-between items-center bg-slate-50 dark:bg-slate-900/20 p-4 rounded-xl">
                <div>
                  <span className="text-[10px] text-slate-450 block font-bold">Suggested Rating Standard</span>
                  <span className="text-md font-extrabold text-teal-600">{appraisalDraft.suggestedRating}</span>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  Calculated using composite weights &bull; HR copy only
                </div>
              </div>
            </div>
          )}

          {/* REPORT VIEW 2: MONTHLY PERFORMANCE SUMMARY */}
          {selectedReport === 'monthly' && (
            <div className="space-y-6 text-xs">
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-900">
                <div>
                  <span className="font-bold text-slate-500 block uppercase text-[10px]">Monthly Review Cycle</span>
                  <h4 className="text-sm font-extrabold text-slate-800 dark:text-white mt-0.5">July 2026 Cycle Report</h4>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Employee Target Score</span>
                  <span className="text-lg font-black text-teal-600">82% (Exceeds)</span>
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="font-bold text-xs text-slate-500 uppercase tracking-wide border-b pb-1.5">Registered Operational Goals</h5>
                
                <div className="border rounded-xl overflow-hidden divide-y">
                  {goals.map((g) => (
                    <div key={g.id} className="p-3 bg-white dark:bg-slate-950 flex justify-between items-center gap-4">
                      <div>
                        <h6 className="font-bold text-slate-800 dark:text-slate-200">{g.title}</h6>
                        <p className="text-[10px] text-slate-500 mt-0.5">Category: {g.category} &bull; Priority: {g.priority}</p>
                      </div>
                      <div className="text-right font-bold text-slate-650 dark:text-slate-300 shrink-0">
                        <div>Weight: {g.weightage}%</div>
                        <div className="text-teal-600">Progress: {g.progress}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="font-bold text-xs text-slate-500 uppercase tracking-wide border-b pb-1.5">Weekly Milestones Checklist Log</h5>
                
                <table className="w-full text-left border-collapse border rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-slate-550 border-b font-bold">
                      <th className="p-2">Milestone Task</th>
                      <th className="p-2">Due Date</th>
                      <th className="p-2 text-center">Effort (Est/Act)</th>
                      <th className="p-2 text-right">Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {milestones.map((m) => (
                      <tr key={m.id}>
                        <td className="p-2">
                          <span className="font-bold block text-slate-750 dark:text-slate-350">Week {m.weekNumber}: {m.task}</span>
                          {m.remarks && <span className="text-[10px] text-slate-450 italic mt-0.5">Remarks: "{m.remarks}"</span>}
                          {m.isBlocked && <span className="text-[10px] text-rose-600 font-bold block mt-0.5">Blocked: "{m.blockReason}"</span>}
                        </td>
                        <td className="p-2 text-slate-500">{m.dueDate}</td>
                        <td className="p-2 text-center text-slate-600">10 hrs / {m.actualEffort || '0 hrs'}</td>
                        <td className="p-2 text-right font-bold text-slate-800 dark:text-slate-300">
                          {m.isBlocked ? 'Blocked' : `${m.completionPercentage}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORT VIEW 3: EVIDENCE AUDIT LOGS */}
          {selectedReport === 'evidence' && (
            <div className="space-y-4 text-xs">
              <h5 className="font-bold text-xs text-slate-500 uppercase tracking-wide border-b pb-1.5">Uploaded Evidence Files Integrity Log</h5>
              
              <div className="space-y-3">
                {evidence.map((ev) => {
                  const linkedGoal = goals.find(g => g.id === ev.goalId);
                  return (
                    <div key={ev.id} className="p-3 border rounded-xl bg-white dark:bg-slate-950 flex items-center justify-between hover:shadow-xs transition">
                      <div className="space-y-1">
                        <h6 className="font-bold text-slate-850 dark:text-slate-200">{ev.title}</h6>
                        <p className="text-[10px] text-slate-500">
                          File: <code>{ev.fileName}</code> &bull; Size: {ev.fileSize} &bull; Upload Date: {ev.uploadDate}
                        </p>
                        <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                          Linked Goal Target: "{linkedGoal?.title}"
                        </p>
                      </div>

                      <span className="text-[10px] font-bold text-emerald-650 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-1 rounded border border-emerald-200 shrink-0">
                        Verified Proof
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Signature fields for printing */}
          <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs text-slate-450 dark:text-slate-400 border-t border-slate-100 dark:border-slate-900/50 mt-12">
            <div>
              <div className="h-10"></div>
              <div className="border-t border-slate-200 pt-1.5 font-bold text-slate-700 dark:text-slate-350">Amit Sharma</div>
              <div>Senior Engineer (Production)</div>
            </div>
            <div>
              <div className="h-10"></div>
              <div className="border-t border-slate-200 pt-1.5 font-bold text-slate-700 dark:text-slate-350">Rajesh Kumar</div>
              <div>Manager (Production Operations)</div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
