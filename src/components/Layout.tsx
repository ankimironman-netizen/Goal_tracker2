import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Target, 
  CheckSquare, 
  FileText, 
  ShieldAlert, 
  Settings, 
  Bell, 
  Moon, 
  Sun, 
  Brain, 
  Menu, 
  X,
  ChevronDown,
  RefreshCw,
  Award,
  Send
} from 'lucide-react';
import type { User, UserRole, ChatMessage } from '../types';
import { authService, MOCK_USERS } from '../services/auth';
import { dbService } from '../services/db';
import { aiService } from '../services/ai';

interface LayoutProps {
  children: (props: { 
    currentUser: User; 
    activeTab: string; 
    setActiveTab: (tab: string) => void;
    triggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
    openAISidebar: () => void;
  }) => React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(authService.getCurrentUser());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [isAISidebarOpen, setIsAISidebarOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>('');
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (isAISidebarOpen && chatMessages.length === 0) {
      const initialResponse = aiService.generateChatResponse('', {
        goals: employeeGoals,
        score: currentMonthScore as any,
        milestones: employeeMilestones
      });
      setChatMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: initialResponse,
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [isAISidebarOpen]);

  const handleSendChatMessage = (text: string) => {
    if (!text.trim()) return;
    
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toISOString()
    };
    
    setChatMessages(prev => [...prev, userMsg]);
    
    setTimeout(() => {
      const aiText = aiService.generateChatResponse(text, {
        goals: employeeGoals,
        score: currentMonthScore as any,
        milestones: employeeMilestones
      });
      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        text: aiText,
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, aiMsg]);
    }, 400);
  };

  // Seed / fetch notifications
  const reloadNotifications = () => {
    setNotifications(dbService.getNotifications(currentUser.id));
  };

  useEffect(() => {
    dbService.initialize();
    reloadNotifications();
    
    // Check dark mode
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (systemDark) {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }
  }, [currentUser]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleRoleChange = (role: UserRole) => {
    const user = authService.setCurrentRole(role);
    setCurrentUser(user);
    reloadNotifications();
    setIsMobileMenuOpen(false);
    // Direct managers/admins to dashboard initially
    setActiveTab('dashboard');
  };

  const triggerNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => {
    dbService.addNotification({
      userId: currentUser.id,
      title,
      message,
      type
    });
    reloadNotifications();
  };

  const markAsRead = (id: string) => {
    dbService.markNotificationAsRead(id);
    reloadNotifications();
  };

  const handleResetData = () => {
    if (window.confirm('Reset all goals, milestones, and audit logs to system default?')) {
      dbService.resetAllData();
      setCurrentUser(authService.getCurrentUser());
      reloadNotifications();
      window.location.reload();
    }
  };

  // Get active menu items based on Role permissions
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['Employee', 'Reporting Officer', 'Reviewing Officer', 'Department Head', 'HR Administrator', 'System Administrator'] },
    { id: 'goals', name: 'Goal Management', icon: Target, roles: ['Employee', 'Reporting Officer', 'Reviewing Officer'] },
    { id: 'milestones', name: 'Weekly Milestones', icon: CheckSquare, roles: ['Employee', 'Reporting Officer'] },
    { id: 'reviews', name: 'Reviews & Approvals', icon: Award, roles: ['Reporting Officer', 'Reviewing Officer'] },
    { id: 'reports', name: 'Reports Center', icon: FileText, roles: ['Employee', 'Reporting Officer', 'Reviewing Officer', 'Department Head', 'HR Administrator'] },
    { id: 'audit', name: 'Audit Logs', icon: ShieldAlert, roles: ['HR Administrator', 'System Administrator'] },
    { id: 'settings', name: 'System Settings', icon: Settings, roles: ['System Administrator'] },
  ].filter(item => item.roles.includes(currentUser.role));

  // AI intelligence computations for sidebar
  const employeeGoals = dbService.getGoals('emp-001');
  const employeeMilestones = dbService.getMilestones();
  const employeeScores = dbService.getPerformanceScores('emp-001');
  const currentMonthScore = employeeScores.find(s => s.month === '2026-07') || {
    monthlyScore: 0, goalCompletionRate: 0, consistencyScore: 0, timelinessScore: 0, qualityScore: 0, performanceIndex: 0, aiConfidenceScore: 0
  };



  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      
      {/* 1. SIDEBAR - DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-colors duration-200">
        {/* Header/Logo */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-200 dark:border-slate-800">
          <Brain className="h-7 w-7 text-teal-500 animate-pulse-subtle" />
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-teal-600 to-indigo-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-indigo-400">
            CPIP Enterprise
          </span>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
          <div className="flex items-center gap-3">
            <img 
              src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'} 
              alt={currentUser.name} 
              className="h-10 w-10 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
            />
            <div className="overflow-hidden">
              <h4 className="font-semibold text-sm truncate">{currentUser.name}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{currentUser.designation}</p>
              <span className="inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-950/50 dark:text-teal-400 dark:border-teal-900">
                {currentUser.role}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-gradient-to-r from-teal-500/10 to-indigo-500/10 text-teal-600 dark:text-teal-400 border-l-4 border-teal-500 pl-2' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-teal-500' : ''}`} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* AI Assistant Button */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <button 
            onClick={() => setIsAISidebarOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-teal-600 to-indigo-600 text-white shadow-md hover:from-teal-500 hover:to-indigo-500 transition"
          >
            <div className="flex items-center gap-2">
              <Brain className="h-4.5 w-4.5" />
              <span>AI Performance</span>
            </div>
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></div>
          </button>
        </div>
      </aside>

      {/* 2. SIDEBAR - MOBILE (OVERLAY) */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setIsMobileMenuOpen(false)}></div>
          <aside className="relative flex flex-col w-72 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 p-5">
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-1 rounded bg-slate-100 dark:bg-slate-900 text-slate-500"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-6 border-b border-slate-200 dark:border-slate-800">
              <Brain className="h-7 w-7 text-teal-500" />
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-teal-600 to-indigo-600 bg-clip-text text-transparent">
                CPIP Platform
              </span>
            </div>

            <div className="flex items-center gap-3 py-4 border-b border-slate-200 dark:border-slate-800">
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name} 
                className="h-10 w-10 rounded-full object-cover"
              />
              <div>
                <h4 className="font-semibold text-sm">{currentUser.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{currentUser.designation}</p>
                <span className="inline-block mt-0.5 text-[9px] font-semibold px-1 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                  {currentUser.role}
                </span>
              </div>
            </div>

            <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive 
                        ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-l-4 border-teal-500 pl-2' 
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.name}
                  </button>
                );
              })}
            </nav>

            <button 
              onClick={() => {
                setIsAISidebarOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold bg-gradient-to-r from-teal-600 to-indigo-600 text-white shadow"
            >
              <Brain className="h-4.5 w-4.5" />
              <span>Open AI Advisor</span>
            </button>
          </aside>
        </div>
      )}

      {/* 3. MAIN CONTENT BODY */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* HEADER BAR */}
        <header className="h-16 flex items-center justify-between px-4 md:px-8 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded md:hidden hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold capitalize text-slate-800 dark:text-slate-100">
                {activeTab === 'dashboard' ? `${currentUser.role} Dashboard` : activeTab.replace('-', ' ')}
              </h2>
              <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400">
                {currentUser.department} &bull; {currentUser.location}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            
            {/* DEMO SWITCHER WIDGET */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900 transition">
                <RefreshCw className="h-3.5 w-3.5 animate-spin-hover" />
                <span>Demo Role Switcher</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-lg hidden group-hover:block hover:block z-50">
                <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-t-xl text-[10px] font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider text-center">
                  Select System Role View
                </div>
                <div className="p-1 space-y-0.5">
                  {(Object.keys(MOCK_USERS) as UserRole[]).map((role) => (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition ${
                        currentUser.role === role 
                          ? 'bg-teal-500 text-white' 
                          : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
                <div className="p-1 border-t border-slate-200 dark:border-slate-800">
                  <button 
                    onClick={handleResetData}
                    className="w-full text-center px-3 py-2 rounded-lg text-[10px] font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20 transition"
                  >
                    Reset System Database
                  </button>
                </div>
              </div>
            </div>

            {/* DARK / LIGHT THEME TOGGLE */}
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400 transition"
              title="Toggle Dark/Light Mode"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* NOTIFICATIONS WIDGET */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400 transition relative"
              >
                <Bell className="h-4.5 w-4.5" />
                {notifications.some(n => !n.isRead) && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500"></span>
                )}
              </button>

              {isNotifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl z-50">
                    <div className="p-3 font-semibold text-sm border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                      <span>Notifications ({notifications.filter(n => !n.isRead).length})</span>
                      <button onClick={() => setIsNotifOpen(false)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-900">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400">No notifications.</div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`p-3 text-xs transition hover:bg-slate-50 dark:hover:bg-slate-900 ${
                              !notif.isRead ? 'bg-teal-500/5 font-medium' : ''
                            }`}
                          >
                            <div className="flex justify-between items-start gap-1">
                              <span className={`font-semibold ${
                                notif.type === 'danger' ? 'text-rose-600 dark:text-rose-400' :
                                notif.type === 'warning' ? 'text-amber-600 dark:text-amber-400' :
                                notif.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' :
                                'text-indigo-600 dark:text-indigo-400'
                              }`}>{notif.title}</span>
                              {!notif.isRead && (
                                <button 
                                  onClick={() => markAsRead(notif.id)}
                                  className="text-[9px] text-teal-600 hover:underline shrink-0"
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                            <p className="text-slate-600 dark:text-slate-350 mt-1">{notif.message}</p>
                            <span className="block mt-1 text-[9px] text-slate-400">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* CONTAINER FOR CHILDREN */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/50 dark:bg-slate-900/50">
          {children({ 
            currentUser, 
            activeTab, 
            setActiveTab, 
            triggerNotification, 
            openAISidebar: () => setIsAISidebarOpen(true) 
          })}
        </main>
      </div>

      {/* 4. AI PERFORMANCE INTELLIGENCE SIDEBAR (SLIDE-OUT) */}
      {isAISidebarOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setIsAISidebarOpen(false)}></div>
          
          <div className="relative w-full max-w-md h-full bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-slide-in">
            {/* AI Sidebar Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-teal-600 to-indigo-600 text-white flex justify-between items-center bg-glow">
              <div className="flex items-center gap-2.5">
                <Brain className="h-6 w-6" />
                <div>
                  <h3 className="font-bold text-sm">Continuous Performance AI</h3>
                  <p className="text-[10px] text-teal-100 font-medium">Conversational Heuristics & Operations Advisor</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAISidebarOpen(false)}
                className="p-1 rounded bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* AI Diagnostics Content */}
            <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-slate-950/20">
              
              {/* Score breakdown metrics rollup */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 backdrop-blur-md">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-slate-50 dark:bg-slate-900/30 p-1.5 rounded border border-slate-200/50 dark:border-slate-800/50">
                    <span className="block text-[8px] text-slate-500 dark:text-slate-400 uppercase font-bold">Goal Comp</span>
                    <span className="text-xs font-black text-teal-500">{currentMonthScore.goalCompletionRate}%</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/30 p-1.5 rounded border border-slate-200/50 dark:border-slate-800/50">
                    <span className="block text-[8px] text-slate-500 dark:text-slate-400 uppercase font-bold">Consistency</span>
                    <span className="text-xs font-black text-indigo-500">{currentMonthScore.consistencyScore}%</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/30 p-1.5 rounded border border-slate-200/50 dark:border-slate-800/50">
                    <span className="block text-[8px] text-slate-500 dark:text-slate-400 uppercase font-bold">Timeliness</span>
                    <span className="text-xs font-black text-amber-500">{currentMonthScore.timelinessScore}%</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/30 p-1.5 rounded border border-slate-200/50 dark:border-slate-800/50">
                    <span className="block text-[8px] text-slate-500 dark:text-slate-400 uppercase font-bold">Perf Index</span>
                    <span className="text-xs font-black text-emerald-500">{currentMonthScore.performanceIndex}%</span>
                  </div>
                </div>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-2xl p-3 text-xs shadow-xs leading-relaxed whitespace-pre-line ${
                        msg.sender === 'user' 
                          ? 'bg-gradient-to-r from-teal-650 to-indigo-650 text-white rounded-tr-none border border-teal-500/20' 
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 text-slate-800 dark:text-slate-200 rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Chip Actions */}
              <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                <span className="block text-[9px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wide mb-1.5">Frequently Asked Queries:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '📊 How is score calculated?', query: 'How is my score calculated?' },
                    { label: '💡 Suggest a new goal', query: 'Suggest a new goal' },
                    { label: '⚠️ Burnout safety check', query: 'Am I at risk of burnout?' },
                    { label: '📋 Year-end appraisal', query: 'Draft appraisal summary' }
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendChatMessage(chip.query)}
                      className="text-[10px] px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition font-medium"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Input Box */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChatMessage(chatInput);
                }}
                className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex gap-2"
              >
                <input 
                  type="text" 
                  placeholder="Ask AI about goals, consistency, calculations..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 p-2 text-xs border border-slate-250 dark:border-slate-800 bg-transparent rounded-xl focus:ring-1 focus:ring-teal-500 focus:border-teal-500 dark:text-white"
                />
                <button 
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="p-2 rounded-xl bg-teal-650 text-white hover:bg-teal-500 disabled:opacity-50 transition shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

            </div>

            {/* AI Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-center text-[10px] text-slate-400">
              CPIP Continuous Diagnostics engine v1.2 &bull; Enterprise Compliance Ready
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
