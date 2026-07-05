import React from 'react';
import { 
  Building, 
  Award, 
  TrendingDown, 
  TrendingUp, 
  AlertOctagon, 
  ShieldCheck, 
  Layers,
  FileText
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line,
  Cell
} from 'recharts';


interface DirectorDashboardProps {
  triggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const DirectorDashboard: React.FC<DirectorDashboardProps> = ({ triggerNotification }) => {
  // Aggregate Department stats mock
  const departmentScores = [
    { name: 'Safety & HSE', score: 92, status: 'Outstanding', fill: '#10b981' },
    { name: 'Operations', score: 88, status: 'Exceeds', fill: '#3b82f6' },
    { name: 'Exploration', score: 84, status: 'Meets', fill: '#8b5cf6' },
    { name: 'Drilling Services', score: 76, status: 'Meets', fill: '#f59e0b' },
    { name: 'Finance & Accounts', score: 82, status: 'Meets', fill: '#6366f1' },
    { name: 'Procurement & Log', score: 71, status: 'Needs Dev', fill: '#ef4444' }
  ];

  // Asset Performance index
  const assetMetrics = [
    { asset: 'Rig Sagar Samrat', performance: 94, availability: '98.5%', risk: 'Low' },
    { asset: 'Rig Sagar Bhushan', performance: 86, availability: '95.2%', risk: 'Medium' },
    { asset: 'KG Basin Onshore', performance: 88, availability: '96.8%', risk: 'Low' },
    { asset: 'Hazira Processing', performance: 81, availability: '92.1%', risk: 'High' }
  ];

  // Location productivity trends
  const locationData = [
    { name: 'Mumbai Offshore', productivity: 91, delayHours: 45 },
    { name: 'Kakinada Asset', productivity: 86, delayHours: 80 },
    { name: 'Assam Assets', productivity: 78, delayHours: 120 },
    { name: 'Delhi Headquarters', productivity: 89, delayHours: 20 },
    { name: 'Dehradun IT Center', productivity: 92, delayHours: 15 }
  ];

  // Top / Lagging categories
  const highPerformers = [
    { name: 'Safety & HSE Team', detail: '100% compliance on Rig deluge checklists & gas sensor updates.' },
    { name: 'Rig Sagar Samrat Crew', detail: 'Maintained crude extraction at 12,200 barrels daily for 20 days straight.' }
  ];

  const criticalIssues = [
    { name: 'Procurement Valve Delay', detail: '5 active operations milestones currently blocked by secondary valve imports approvals.' },
    { name: 'Drilling Crew Training Gap', detail: 'Lagging performance score in Drilling Services due to manual logs entry speed in SAP.' }
  ];

  const handleDownloadExcel = () => {
    triggerNotification('Downloading Report', 'Enterprise Departmental Productivity Report (CSV) has been queued for download.', 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* 1. EXECUTIVE INDICATORS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Enterprise Productivity</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">85.4%</h3>
            <span className="text-[10px] text-emerald-600 font-bold block mt-1 flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" /> +1.2% this quarter
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Layers className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Outstanding Departments</span>
            <h3 className="text-2xl font-black mt-1 text-emerald-650">2 Sectors</h3>
            <span className="text-[10px] text-slate-450">Safety HSE & Operations</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Critical Operational Delays</span>
            <h3 className="text-2xl font-black mt-1 text-rose-650">12 Blockers</h3>
            <span className="text-[10px] text-rose-600 font-bold block mt-1">Blocked by Procurement / IT</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertOctagon className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Average KPI Weightage</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">92% Align</h3>
            <span className="text-[10px] text-slate-400">Linked to Annual targets</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Award className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 2. ANALYTICS GRAPHS: DEPARTMENTAL & GEOGRAPHIC CHARTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Department performance chart */}
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Department Performance Index</h4>
            <button 
              onClick={handleDownloadExcel}
              className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1"
            >
              <FileText className="h-3 w-3" /> Export data
            </button>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentScores} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-900" />
                <XAxis type="number" domain={[0, 100]} className="text-[9px] text-slate-400" />
                <YAxis dataKey="name" type="category" width={110} className="text-[9px] text-slate-500 font-medium" />
                <Tooltip contentStyle={{ fontSize: '11px' }} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {departmentScores.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Location productivity index line chart */}
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-4">Location Productivity & Delay Hours</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-900" />
                <XAxis dataKey="name" className="text-[9px] text-slate-400" />
                <YAxis className="text-[9px] text-slate-400" />
                <Tooltip contentStyle={{ fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line type="monotone" dataKey="productivity" name="Productivity Index (%)" stroke="#10b981" strokeWidth={2.5} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="delayHours" name="Milestone Delay Hours" stroke="#ef4444" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 3. PHYSICAL ASSET TRACKING TABLE */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
        <h4 className="font-bold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-900 pb-3">
          Critical Asset Integrity & Performance Report
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-900 text-slate-450 font-bold">
                <th className="py-2.5 px-2">Asset Name</th>
                <th className="py-2.5 px-2">Functional Availability</th>
                <th className="py-2.5 px-2 text-center">Performance Rating</th>
                <th className="py-2.5 px-2 text-center">Active Safety Risk</th>
                <th className="py-2.5 px-2 text-right">Integrity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
              {assetMetrics.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition">
                  <td className="py-3 px-2 font-bold text-slate-850 dark:text-slate-200 flex items-center gap-2">
                    <Building className="h-4 w-4 text-slate-400" />
                    <span>{item.asset}</span>
                  </td>
                  <td className="py-3 px-2 font-semibold text-emerald-600">{item.availability}</td>
                  <td className="py-3 px-2 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <div className="w-20 bg-slate-100 dark:bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-teal-500 h-full rounded-full" style={{ width: `${item.performance}%` }}></div>
                      </div>
                      <span className="font-bold text-[10px] text-slate-500">{item.performance}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className={`inline-block font-bold text-[9px] px-2 py-0.5 rounded ${
                      item.risk === 'High' ? 'bg-rose-100 text-rose-800' :
                      item.risk === 'Medium' ? 'bg-amber-100 text-amber-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {item.risk} Risk
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right text-slate-600 font-medium">
                    {item.performance >= 90 ? 'Optimal Yield' : item.performance >= 80 ? 'Operational' : 'Maintenance Advised'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. PERFORMANCE HIGHLIGHTS & CRITICAL ROADBLOCKS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Top performing groups */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <h4 className="font-bold text-xs uppercase tracking-wide text-emerald-600 dark:text-emerald-450 border-b border-slate-100 dark:border-slate-900 pb-2 mb-3">
            Top Performing Divisions
          </h4>
          <div className="space-y-4">
            {highPerformers.map((item, idx) => (
              <div key={idx} className="flex gap-3 text-xs">
                <div className="h-7 w-7 rounded bg-emerald-500/10 text-emerald-600 shrink-0 flex items-center justify-center">
                  <TrendingUp className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h5 className="font-bold text-slate-800 dark:text-slate-200">{item.name}</h5>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lagging or blocked sectors */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <h4 className="font-bold text-xs uppercase tracking-wide text-rose-600 dark:text-rose-450 border-b border-slate-100 dark:border-slate-900 pb-2 mb-3">
            Critical Delayed Blocks (Director Escalation)
          </h4>
          <div className="space-y-4">
            {criticalIssues.map((item, idx) => (
              <div key={idx} className="flex gap-3 text-xs">
                <div className="h-7 w-7 rounded bg-rose-500/10 text-rose-600 shrink-0 flex items-center justify-center">
                  <TrendingDown className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h5 className="font-bold text-slate-800 dark:text-slate-200">{item.name}</h5>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
