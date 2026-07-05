import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Database, 
  Trash2, 
  Download, 
  Search,
  FileSpreadsheet,
  Globe,
  Settings
} from 'lucide-react';
import type { User } from '../types';
import { dbService } from '../services/db';
import { authService } from '../services/auth';

interface AdminDashboardProps {
  currentUser: User;
  triggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  currentUser, 
  triggerNotification 
}) => {
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [logFilterAction, setLogFilterAction] = useState('All');
  
  // Reports Exporter States
  const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'annual'>('monthly');
  const [reportMonth, setReportMonth] = useState('2026-07');
  const [reportDept, setReportDept] = useState('All');

  const loadData = () => {
    setAuditLogs(authService.getAuditLogs());
  };

  useEffect(() => {
    loadData();
    // Refresh logs periodically for demo
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleClearLogs = () => {
    if (window.confirm('Clear all system audit logs? This action is recorded in the master trail.')) {
      authService.clearAuditLogs();
      authService.logAction(currentUser, 'Clear Logs', 'All system security audit logs cleared by administrator.');
      triggerNotification('Logs Cleared', 'System audit logs cleared.', 'warning');
      loadData();
    }
  };

  const handleResetDB = () => {
    if (window.confirm('WARNING: This will delete all user modifications, goals progress, and reseed the platform to initial ONGC mock states. Continue?')) {
      dbService.resetAllData();
      triggerNotification('System Reset Complete', 'Database re-seeded successfully.', 'success');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const handleExportCSV = (e: React.FormEvent) => {
    e.preventDefault();
    triggerNotification(
      'Export Initiated', 
      `Generating ${reportType} CSV export for ${reportDept} department...`, 
      'success'
    );

    // Mock CSV trigger download
    const csvContent = "data:text/csv;charset=utf-8,Employee,Department,Month,Score,MilestonesCompleted,RiskStatus\n" +
      "Amit Sharma,Operations,2026-07,82%,3/4,Low Risk\n" +
      "Rohan Das,Operations,2026-07,76%,2/4,High Workload\n" +
      "Sunita Rao,Safety,2026-07,95%,4/4,Zero Risk\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CPIP_Report_${reportType}_${reportMonth}_${reportDept}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter audit logs
  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = 
      log.userName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesFilter = logFilterAction === 'All' || log.action === logFilterAction;
    return matchesSearch && matchesFilter;
  });


  return (
    <div className="space-y-6">
      
      {/* 1. STATUS WIDGETS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Audit Logs</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">{auditLogs.length} Records</h3>
            <span className="text-[10px] text-slate-400 block mt-1">Capped at 500 records</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Active User Sessions</span>
            <h3 className="text-2xl font-black mt-1 text-emerald-650">6 Roles Active</h3>
            <span className="text-[10px] text-slate-450">Demo context initialized</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Security Network</span>
            <h3 className="text-2xl font-black mt-1 text-teal-650">SSO Ready</h3>
            <span className="text-[10px] text-slate-400">Audit track active</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Globe className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Database Engine</span>
            <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">LocalStorage</h3>
            <span className="text-[10px] text-indigo-500 font-bold block mt-1">Firebase Compliant API</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-400 flex items-center justify-center">
            <Database className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: SYSTEM SETTINGS & REPORT EXPORTS */}
        <div className="space-y-6 md:col-span-1">
          
          {/* Reports generator form */}
          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-900">
              <Download className="h-4.5 w-4.5 text-teal-500" />
              <span>Enterprise Report Exporter</span>
            </h4>

            <form onSubmit={handleExportCSV} className="space-y-3 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-500">Report Framework</label>
                <select 
                  value={reportType}
                  onChange={(e: any) => setReportType(e.target.value)}
                  className="w-full p-2 border border-slate-250 dark:border-slate-850 bg-slate-900 text-slate-300 rounded-lg"
                >
                  <option value="monthly">Monthly Performance Breakdown</option>
                  <option value="quarterly">Quarterly Corporate Summary</option>
                  <option value="annual">Annual Appraisal Verification Report</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-500">Target Month</label>
                <input 
                  type="month" 
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="w-full p-2 border border-slate-250 dark:border-slate-850 bg-transparent rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-500">Target Department</label>
                <select 
                  value={reportDept}
                  onChange={(e) => setReportDept(e.target.value)}
                  className="w-full p-2 border border-slate-250 dark:border-slate-850 bg-slate-900 text-slate-300 rounded-lg"
                >
                  <option value="All">All Departments</option>
                  <option value="Operations">Operations</option>
                  <option value="Safety">Safety & HSE</option>
                  <option value="Drilling">Drilling Services</option>
                  <option value="Finance">Finance & Accounts</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-semibold shadow transition"
              >
                <FileSpreadsheet className="h-4.5 w-4.5" />
                <span>Export Report to Excel/CSV</span>
              </button>
            </form>
          </div>

          {/* System Control Panel */}
          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-900">
              <Settings className="h-4.5 w-4.5 text-indigo-500" />
              <span>System Control Console</span>
            </h4>
            <div className="space-y-3">
              <button 
                onClick={handleResetDB}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-450 dark:hover:bg-rose-950/20 rounded-lg text-xs font-semibold transition"
              >
                <Trash2 className="h-4.5 w-4.5 animate-pulse-subtle" />
                <span>Reseed Platform Database</span>
              </button>

              <div className="text-[10px] text-slate-450 leading-relaxed text-center">
                Wipes all localized modifications and restores preloaded ONGC rigs, goals, and comment audit streams.
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SECURITY AUDIT TRAIL LOGS */}
        <div className="md:col-span-2 bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 dark:border-slate-900 pb-3 gap-3">
              <div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-white">Security Audit Log (Live Trail)</h4>
                <p className="text-xs text-slate-400">Records logins, role switches, goal updates, and ratings reviews</p>
              </div>
              <button 
                onClick={handleClearLogs}
                className="text-xs text-rose-500 hover:underline font-bold shrink-0"
              >
                Clear logs
              </button>
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap text-xs">
              <div className="relative flex-1 min-w-40">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search user actions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full p-2 pl-8 border border-slate-200 dark:border-slate-850 bg-transparent rounded-lg text-xs"
                />
              </div>

              <select 
                value={logFilterAction}
                onChange={(e) => setLogFilterAction(e.target.value)}
                className="p-2 border border-slate-200 dark:border-slate-850 bg-slate-900 rounded-lg text-slate-300"
              >
                <option value="All">All Actions</option>
                <option value="Create Goal">Create Goal</option>
                <option value="Update Goal">Update Goal</option>
                <option value="Update Milestone">Update Milestone</option>
                <option value="Switch Role">Switch Role</option>
                <option value="Rate Performance">Rate Performance</option>
              </select>
            </div>

            {/* Logs List */}
            <div className="space-y-3.5 max-h-[30rem] overflow-y-auto pr-1">
              {filteredLogs.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-10">No matching audit logs found.</div>
              ) : (
                filteredLogs.map((log) => (
                  <div key={log.id} className="text-xs border-b border-slate-100 dark:border-slate-900 pb-3 last:border-b-0 space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span className="font-bold uppercase tracking-wider">{log.timestamp}</span>
                      <span>IP: {log.ipAddress}</span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-850 dark:text-slate-200">{log.userName}</span>
                      <span className="text-[10px] text-slate-500 font-semibold px-1 rounded bg-slate-100 dark:bg-slate-900">{log.userRole}</span>
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider border border-indigo-200 dark:border-indigo-900 px-1 rounded">
                        {log.action}
                      </span>
                    </div>
                    <p className="text-slate-650 dark:text-slate-350">{log.details}</p>
                  </div>
                ))
              )}
            </div>

          </div>

          <div className="text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-3 text-center">
            System complies with ISO 27001 Security logs encryption protocols.
          </div>
        </div>

      </div>

    </div>
  );
};
