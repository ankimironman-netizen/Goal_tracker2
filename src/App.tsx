import React from 'react';
import { Layout } from './components/Layout';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { ManagerDashboard } from './components/ManagerDashboard';
import { DirectorDashboard } from './components/DirectorDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ReportsCenter } from './components/ReportsCenter';
import { Settings, ShieldCheck, HeartHandshake } from 'lucide-react';
import './App.css';

const App: React.FC = () => {
  return (
    <Layout>
      {({ currentUser, activeTab, setActiveTab, triggerNotification, openAISidebar }) => {
        // Router mappings
        switch (activeTab) {
          case 'dashboard':
            if (currentUser.role === 'Employee') {
              return (
                <EmployeeDashboard 
                  currentUser={currentUser} 
                  triggerNotification={triggerNotification} 
                  openAISidebar={openAISidebar}
                />
              );
            }
            if (currentUser.role === 'Reporting Officer' || currentUser.role === 'Reviewing Officer') {
              return (
                <ManagerDashboard 
                  currentUser={currentUser} 
                  triggerNotification={triggerNotification} 
                />
              );
            }
            if (currentUser.role === 'Department Head') {
              return (
                <DirectorDashboard 
                  triggerNotification={triggerNotification} 
                />
              );
            }
            if (currentUser.role === 'HR Administrator' || currentUser.role === 'System Administrator') {
              return (
                <AdminDashboard 
                  currentUser={currentUser} 
                  triggerNotification={triggerNotification} 
                />
              );
            }
            return <div className="p-4 text-center">Dashboard not found for role {currentUser.role}</div>;

          case 'goals':
            return (
              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center shadow-xs">
                  <div>
                    <h3 className="font-bold text-base text-slate-850 dark:text-white">Goal Workspace Routing</h3>
                    <p className="text-xs text-slate-500">Redirected to Employee Goal configuration panels</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('dashboard')} 
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition"
                  >
                    Open Employee View
                  </button>
                </div>
                {/* Fallback rendering Employee panel so goals can be configured by managers too */}
                <EmployeeDashboard 
                  currentUser={{
                    id: 'emp-001',
                    name: 'Amit Sharma',
                    email: 'amit.sharma@ongc.co.in',
                    role: 'Employee',
                    department: 'Operations',
                    designation: 'Senior Engineer (Production)',
                    experienceYears: 6,
                    location: 'Mumbai Offshore Asset',
                    grade: 'E-3'
                  }} 
                  triggerNotification={triggerNotification} 
                  openAISidebar={openAISidebar}
                />
              </div>
            );

          case 'milestones':
            return (
              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center shadow-xs">
                  <div>
                    <h3 className="font-bold text-base text-slate-850 dark:text-white">Weekly Kanban Workspace</h3>
                    <p className="text-xs text-slate-500">Milestone checklists routing for production targets</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('dashboard')} 
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition"
                  >
                    Open Employee View
                  </button>
                </div>
                <EmployeeDashboard 
                  currentUser={{
                    id: 'emp-001',
                    name: 'Amit Sharma',
                    email: 'amit.sharma@ongc.co.in',
                    role: 'Employee',
                    department: 'Operations',
                    designation: 'Senior Engineer (Production)',
                    experienceYears: 6,
                    location: 'Mumbai Offshore Asset',
                    grade: 'E-3'
                  }} 
                  triggerNotification={triggerNotification} 
                  openAISidebar={openAISidebar}
                />
              </div>
            );

          case 'reviews':
            return (
              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-base text-slate-850 dark:text-white">Reviews & Approvals Workspace</h3>
                    <p className="text-xs text-slate-500">Review workflows and stars calculator for managers</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('dashboard')} 
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition"
                  >
                    Open Manager View
                  </button>
                </div>
                <ManagerDashboard 
                  currentUser={currentUser} 
                  triggerNotification={triggerNotification} 
                />
              </div>
            );

          case 'reports':
            return (
              <ReportsCenter 
                currentUser={currentUser} 
                triggerNotification={triggerNotification} 
              />
            );

          case 'audit':
            return (
              <AdminDashboard 
                currentUser={currentUser} 
                triggerNotification={triggerNotification} 
              />
            );

          case 'settings':
            return (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white border-b pb-3 flex items-center gap-1.5">
                    <Settings className="h-4.5 w-4.5 text-slate-500" />
                    <span>CPIP System Configurations</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-650 dark:text-slate-350">
                    <div className="space-y-3">
                      <h5 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        <span>Security & Access Audits</span>
                      </h5>
                      <p>SSO Integrations are pre-configured to authenticate using standard ONGC corporate Active Directory schemas.</p>
                      <p>Session Timeout is configured at 15 minutes of user inactivity with automatic local clearance.</p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        <HeartHandshake className="h-4 w-4 text-indigo-500" />
                        <span>SAP ERP Synchronizations</span>
                      </h5>
                      <p>Real-time sync coordinates milestones logs directly with SAP PM (Plant Maintenance) and HRMS modules.</p>
                      <p>Weekly check-ins automatically register updates in regional databases every Saturday at 18:00 IST.</p>
                    </div>
                  </div>
                </div>
              </div>
            );

          default:
            return <div className="p-4 text-center">Page "{activeTab}" under construction.</div>;
        }
      }}
    </Layout>
  );
};

export default App;
