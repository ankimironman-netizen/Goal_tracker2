import type { Goal, PerformanceScore, Milestone } from '../types';

export interface SmartValidationResult {
  isSMART: boolean;
  score: number; // 0-100
  criteria: {
    specific: boolean;
    measurable: boolean;
    achievable: boolean;
    relevant: boolean;
    timeBound: boolean;
  };
  feedback: string;
  suggestedTitle: string;
  suggestedDescription: string;
  suggestedOutput: string;
}

type KPIRecommendation = {
  title: string;
  description: string;
  expectedOutput: string;
  category: Goal['category'];
  priority: Goal['priority'];
  weightage: number;
  riskLevel: Goal['riskLevel'];
};

export const aiService = {
  /**
   * Evaluates if a monthly goal is SMART and provides optimization suggestions.
   */
  validateGoal(title: string, description: string, expectedOutput: string): SmartValidationResult {
    const combinedText = `${title} ${description} ${expectedOutput}`.toLowerCase();
    
    // SMART Criteria Heuristics
    const hasNumbers = /\b\d+\b|%/.test(combinedText); // Measurable
    const hasTimeline = /before|by|target|date|deadline|days|month|july|august|september|october|november|december\b/.test(combinedText); // Time-bound
    const isSpecific = title.trim().split(/\s+/).length >= 3 && combinedText.length > 35; // Specific
    const isAchievable = !/100% uptime|zero delay|always|infinite|every single/i.test(combinedText); // Achievable
    const isRelevant = /efficiency|safety|production|compliance|pipeline|cost|hse|sap|audit|maintenance|reliability|vendor/i.test(combinedText); // Relevant
    
    let score = 0;
    if (isSpecific) score += 20;
    if (hasNumbers) score += 20;
    if (isAchievable) score += 20;
    if (isRelevant) score += 20;
    if (hasTimeline) score += 20;

    const criteria = {
      specific: isSpecific,
      measurable: hasNumbers,
      achievable: isAchievable,
      relevant: isRelevant,
      timeBound: hasTimeline,
    };

    const isSMART = score >= 80;

    // Generate context-aware suggestions
    let suggestedTitle = title;
    let suggestedDescription = description;
    let suggestedOutput = expectedOutput;
    let feedback = 'Excellent! This goal meets standard SMART requirements.';

    if (!isSMART) {
      if (title.toLowerCase().includes('safety') || description.toLowerCase().includes('safety')) {
        suggestedTitle = 'Enhance Safety Inspection Compliance';
        suggestedDescription = 'Conduct routine weekly offshore rig inspections, closing safety observations within 48 hours to minimize incident reporting rates.';
        suggestedOutput = '8 safety inspections completed and at least 95% of safety compliance recommendations successfully resolved before the target date.';
        feedback = 'Your goal is a bit general. Make it measurable by adding specific audit frequencies and resolution rates.';
      } else if (title.toLowerCase().includes('production') || title.toLowerCase().includes('drilling') || description.toLowerCase().includes('oil')) {
        suggestedTitle = 'Optimize Daily Drilling Yields & Reduce NPT';
        suggestedDescription = 'Monitor drilling assets, coordinate with engineers to minimize Non-Productive Time (NPT) by streamlining vendor coordination and equipment staging.';
        suggestedOutput = 'Average drilling NPT reduced by 15% and daily crude output maintained at 98% of target levels.';
        feedback = 'Specify the target reduction in downtime or percentage levels for production targets to ensure it is measurable.';
      } else {
        suggestedTitle = title.length > 5 ? `Execute ${title} Project Deliverables` : 'Optimize Project Delivery Timelines';
        suggestedDescription = `${description || 'Establish structural timelines and coordinate milestone completion with finance and vendor teams to prevent delay.'}`;
        suggestedOutput = 'Complete all 4 planned milestones with 100% evidence upload and achieve >90% on-time milestone sign-offs.';
        feedback = 'This goal needs metric targets. Specify the percentage of milestones completed and specific quality indicators.';
      }
    }

    return {
      isSMART,
      score,
      criteria,
      feedback,
      suggestedTitle,
      suggestedDescription,
      suggestedOutput,
    };
  },

  /**
   * Recommends KPIs based on department and designation.
   */
  recommendKPIs(department: string, _designation: string): Array<KPIRecommendation> {
    const list: Record<string, KPIRecommendation[]> = {
      Operations: [
        {
          title: 'Ensure Asset Integrity & Equipment Availability',
          description: 'Perform regular scheduled preventative maintenance checks on offshore oil/gas production rigs. Maintain equipment logs in SAP.',
          expectedOutput: 'Achieve >98% asset availability and ensure zero critical safety incidents during the operations cycle.',
          category: 'Operations',
          priority: 'High',
          weightage: 25,
          riskLevel: 'Medium',
        },
        {
          title: 'Minimize Non-Productive Time (NPT) in Drilling Services',
          description: 'Oversee casing operations and contractor coordination to speed up drilling cycles and reduce crew idle times.',
          expectedOutput: 'Reduce monthly drilling NPT by 10% compared to previous quarter baseline.',
          category: 'Operations',
          priority: 'High',
          weightage: 25,
          riskLevel: 'High',
        },
        {
          title: 'Conduct Comprehensive Safety (HSE) Audits',
          description: 'Perform site inspections, audit fire suppression systems, and run employee safety training drills.',
          expectedOutput: '100% compliance on mandatory OSHA checklists and close out 90% of safety hazard notifications within 72 hours.',
          category: 'Safety',
          priority: 'Critical',
          weightage: 20,
          riskLevel: 'Low',
        }
      ],
      Finance: [
        {
          title: 'Expedite Capital Expenditure (CAPEX) Approvals',
          description: 'Review and clear pending capital budget allocation requests for oil exploration projects, coordinating with procurement.',
          expectedOutput: 'Reduce CAPEX approval cycle time from 15 days to under 8 business days on average.',
          category: 'Finance',
          priority: 'High',
          weightage: 30,
          riskLevel: 'Medium',
        },
        {
          title: 'Implement Cost Optimization Framework',
          description: 'Analyze vendor maintenance invoices and identify cost-saving leakages in logistics or drilling rentals.',
          expectedOutput: 'Identify and present a detailed audit report showing potential savings of at least ₹15 Lakhs in operations budget.',
          category: 'Finance',
          priority: 'Medium',
          weightage: 20,
          riskLevel: 'Low',
        }
      ],
      Procurement: [
        {
          title: 'Accelerate Drilling Bit Vendor Onboarding',
          description: 'Establish contracts with reliable technical vendors, completing standard background checks and legal vetting.',
          expectedOutput: 'Complete onboarding of 3 certified backup drilling equipment vendors, matching technical specification boards.',
          category: 'Procurement',
          priority: 'High',
          weightage: 30,
          riskLevel: 'High',
        }
      ]
    };

    const recs: KPIRecommendation[] = list[department] || [
      {
        title: 'Optimize Core Departmental Delivery Timelines',
        description: 'Manage individual key task lists, coordinate external dependencies, and report status bi-weekly.',
        expectedOutput: 'Complete 100% of assigned milestones before the monthly deadline with complete documentation.',
        category: 'Operations',
        priority: 'Medium',
        weightage: 25,
        riskLevel: 'Low',
      },
      {
        title: 'Lead Skill Development & Cross-Training',
        description: 'Conduct training workshops or obtain certifications in advanced analytics, SAP systems, or emergency safety protocol.',
        expectedOutput: 'Deliver 1 cross-training session to team members and complete 1 professional certification exam.',
        category: 'Innovation',
        priority: 'Low',
        weightage: 15,
        riskLevel: 'Low',
      }
    ];

    return recs;
  },


  /**
   * Continuous performance diagnostics alerts.
   */
  analyzePerformanceIntelligence(goals: Goal[], score: PerformanceScore, milestones: Milestone[]): {
    alerts: Array<{ type: 'success' | 'warning' | 'info' | 'danger'; text: string; details: string }>;
    burnoutRisk: boolean;
    overachiever: boolean;
    trainingNeeds: boolean;
  } {
    const alerts: Array<{ type: 'success' | 'warning' | 'info' | 'danger'; text: string; details: string }> = [];
    
    // Calc completion rates
    const approvedGoals = goals.filter(g => g.status === 'Approved');
    const totalGoals = approvedGoals.length;
    const completedGoals = approvedGoals.filter(g => g.progress === 100).length;
    
    // Check efforts
    let totalEstimatedEffort = 0;
    let totalActualEffort = 0;
    let blockedMilestones = 0;
    let delayMilestones = 0;

    milestones.forEach(m => {
      const est = parseInt(m.estimatedEffort) || 0;
      const act = parseInt(m.actualEffort) || 0;
      totalEstimatedEffort += est;
      totalActualEffort += act;
      if (m.isBlocked) blockedMilestones++;
      // check if due date passed and completion < 100
      if (new Date(m.dueDate) < new Date() && m.completionPercentage < 100) {
        delayMilestones++;
      }
    });

    const isHighPerformer = score.performanceIndex >= 90;
    const isUnderPerformer = score.performanceIndex < 60;
    const isOverWorking = totalActualEffort > totalEstimatedEffort * 1.25 && totalEstimatedEffort > 0;
    const hasDependencies = blockedMilestones > 0;

    // Build alerts
    if (isHighPerformer) {
      alerts.push({
        type: 'success',
        text: 'Consistent Top Performer',
        details: 'Employee is exceeding targets across all operational metrics. Excellent quality of deliverables.',
      });
    }

    if (isOverWorking && isHighPerformer) {
      alerts.push({
        type: 'warning',
        text: 'Potential Burnout Risk',
        details: `Actual effort is ${( (totalActualEffort / totalEstimatedEffort) * 100 - 100 ).toFixed(0)}% higher than estimated. Highly dedicated but risks exhaustion.`,
      });
    }

    if (isHighPerformer && completedGoals === totalGoals && totalGoals > 0) {
      alerts.push({
        type: 'info',
        text: 'Overachiever Detected: Recommend Goal Scaling',
        details: 'Consistently completes monthly goals with 100% marks before deadline. Suggest increasing KPI difficulty or adding leadership goals next cycle.',
      });
    }

    if (hasDependencies) {
      alerts.push({
        type: 'warning',
        text: `${blockedMilestones} Task(s) Blocked by External Dependencies`,
        details: 'Operational blocks detected due to external departments (e.g. Procurement/Legal approvals). Performance score is insulated from these delay penalties.',
      });
    }

    if (delayMilestones > 0 && !hasDependencies) {
      alerts.push({
        type: 'danger',
        text: 'Target Delivery at Risk',
        details: `${delayMilestones} milestone(s) are past due date with incomplete status. Action needed by Reporting Officer.`,
      });
    }

    if (isUnderPerformer && !hasDependencies) {
      alerts.push({
        type: 'danger',
        text: 'Skill Gap & Training Need Indicated',
        details: 'Sustained delay trends. Recommended action: assign technical training on SAP Operations and buddy mentoring.',
      });
    }

    return {
      alerts,
      burnoutRisk: isOverWorking && isHighPerformer,
      overachiever: isHighPerformer && completedGoals === totalGoals && totalGoals > 0,
      trainingNeeds: isUnderPerformer,
    };
  },

  /**
   * Annual automatic appraisal generator draft.
   */
  generateAppraisalDraft(employeeName: string, goals: Goal[], score: PerformanceScore): {
    achievements: string[];
    contributions: string[];
    strengths: string[];
    improvements: string[];
    trainingSuggestions: string[];
    suggestedRating: string;
    summaryText: string;
  } {
    const completedGoals = goals.filter(g => g.progress === 100);
    const completedTitles = completedGoals.map(g => g.title);
    
    const achievements = completedTitles.length > 0 
      ? completedTitles.map(title => `Successfully completed goal: "${title}" with full audit compliance.`)
      : ['Initiated multiple core performance goals and established milestones.'];
      
    if (score.performanceIndex >= 90) {
      achievements.unshift('Maintained exceptional consistency score above 90% across the performance review period.');
    }

    const contributions = [
      `Aligned all personal efforts with departmental targets, achieving ${score.goalCompletionRate}% overall completion.`,
      'Maintained supporting electronic evidence logs for operations validation audits.'
    ];

    const strengths = score.performanceIndex >= 85 
      ? ['High accountability & ownership', 'Strong problem solving under dependency roadblocks', 'Accurate time estimations']
      : ['Diligent task execution', 'Open to feedback and quick adjustments', 'Systematic milestone updates'];

    const improvements = score.performanceIndex >= 90
      ? ['Can assume greater leadership and team mentoring responsibilities.', 'Should focus on higher-tier technical goal scaling.']
      : ['Enhance contingency planning for external department dependencies.', 'Improve early flagging of milestone delays in the system.'];

    const trainingSuggestions = score.performanceIndex < 75
      ? ['Operations Management & Resource Scheduling', 'Corporate Procurement & Vendor Workflows', 'Effective Communication & Roadblock Flagging']
      : ['Strategic Execution & Leadership Excellence', 'Advanced Asset Risk Modeling', 'SAP Enterprise Architect Program'];

    let suggestedRating = 'Meets Expectations (A3)';
    if (score.performanceIndex >= 90) suggestedRating = 'Outstanding (A1)';
    else if (score.performanceIndex >= 80) suggestedRating = 'Very Good (A2)';
    else if (score.performanceIndex < 60) suggestedRating = 'Needs Development (A4)';

    const summaryText = `${employeeName} has demonstrated a ${score.performanceIndex >= 80 ? 'strong' : 'steady'} commitment to continuous performance tracking. With an overall performance index of ${score.performanceIndex}%, they completed ${completedGoals.length} out of ${goals.length} registered goals. They have maintained a ${score.consistencyScore}% consistency rate, showing highly reliable outputs in ${goals[0]?.category || 'their primary functional'} tasks.`;

    return {
      achievements,
      contributions,
      strengths,
      improvements,
      trainingSuggestions,
      suggestedRating,
      summaryText,
    };
  },

  /**
   * Generates interactive context-aware chatbot responses based on the query and active employee data.
   */
  generateChatResponse(
    query: string, 
    context: { goals: Goal[], score: PerformanceScore, milestones: Milestone[] }
  ): string {
    const q = query.toLowerCase();
    const goals = context.goals || [];
    const score = context.score || { performanceIndex: 0, consistencyScore: 0, timelinessScore: 0, goalCompletionRate: 0 };
    const milestones = context.milestones || [];
    
    const totalGoals = goals.length;
    const completedGoals = goals.filter(g => g.progress === 100).length;
    
    // 1. RECOMMEND A GOAL
    if (q.includes('goal') || q.includes('kpi') || q.includes('suggest') || q.includes('recommend')) {
      return `Based on your operations context, I recommend setting up this monthly KPI:\n\n` +
             `**Title:** Optimize Subsea Pipeline Pressure & Calibrations\n` +
             `**Description:** Monitor flow telemetry and calibrate subsea pressure regulators weekly on Well B-3 to minimize NPT (Non-Productive Time).\n` +
             `**Expected Output:** Maintain subsea pressure indexes at a 99.2% stability factor with zero safety line tripouts.\n` +
             `**Priority/Weight:** High Priority, 25% weightage.\n\n` +
             `You can click **AI Recommended KPIs** on your dashboard to directly import standard operational cards!`;
    }

    // 2. BURNOUT RISK
    if (q.includes('burnout') || q.includes('overwork') || q.includes('effort') || q.includes('hours')) {
      let actual = 0;
      let estimated = 0;
      milestones.forEach(m => {
        actual += parseInt(m.actualEffort) || 0;
        estimated += parseInt(m.estimatedEffort) || 0;
      });

      const ratio = estimated > 0 ? (actual / estimated) : 1;
      if (ratio > 1.25) {
        return `⚠️ **Burnout Risk Warning!** Your actual effort is **${actual} hrs** vs estimated **${estimated} hrs** (${((ratio - 1) * 100).toFixed(0)}% increase). While this shows high dedication, I recommend:
        1. Discussing workload scaling with Rajesh Kumar.
        2. Adjusting future milestone estimations.
        3. Splitting secondary separator calibrations with the backup crew.`;
      }
      return `Your logged effort is **${actual} hrs** vs estimated **${estimated} hrs** (${(ratio * 100).toFixed(0)}%). Your work patterns look healthy and sustainable for this cycle!`;
    }

    // 3. SCORE CALCULATION
    if (q.includes('calculate') || q.includes('consistency') || q.includes('index') || q.includes('timeliness') || q.includes('score')) {
      return `Here is how the CPIP continuous diagnostics engine calculates your **${score.performanceIndex}% Performance Index**:\n\n` +
             `* **Goal Completion (${score.goalCompletionRate}%)**: Weighted progress of all approved goals. (40% weight)\n` +
             `* **Consistency (${score.consistencyScore}%)**: Calculated from standard deviations of weekly milestone completions (insulates blocked tasks). (20% weight)\n` +
             `* **Timeliness (${score.timelinessScore}%)**: Deducts 15 points per overdue milestone and penalizes over-hours. (20% weight)\n` +
             `* **Quality & Rating**: Multiplies your manager star ratings (e.g. ${score.managerRating || 0}/5 stars) into a 30% composite factor.`;
    }

    // 4. APPRAISAL
    if (q.includes('appraisal') || q.includes('draft') || q.includes('review') || q.includes('year-end')) {
      return `Here is a draft of your current performance appraisal summary:\n\n` +
             `*"Amit Sharma has achieved a ${score.performanceIndex}% performance index, completing ${completedGoals} of ${totalGoals} active goals. They have maintained ${score.consistencyScore}% consistency under offshore dependencies."*\n\n` +
             `**Strengths:** High accountability, prompt evidence uploads, subsea telemetry calibrations.\n` +
             `**Suggested Rating:** Outstanding (A1)\n\n` +
             `You can inspect, print or download this draft from the **Reports Center** tab!`;
    }

    // 5. BLOCKED STATUS
    if (q.includes('block') || q.includes('dependency') || q.includes('it') || q.includes('procurement')) {
      const blocked = milestones.filter(m => m.isBlocked);
      if (blocked.length > 0) {
        return `You have **${blocked.length} blocked task(s)** due to external dependencies:
        * ${blocked.map(b => `"${b.task}" (${b.blockReason})`).join('\n')}\n\n` +
        `**CPIP Scoring Protection:** These blocked items are insulated, meaning they *do not* penalize your consistency or timeliness indexes!`;
      }
      return `Outstanding! You currently have zero blocked tasks. All dependencies are clear.`;
    }

    // DEFAULT SUMMARY
    return `Hello Amit! I am your CPIP Performance Assistant. Here is your current snapshot:
    * **Performance Index:** ${score.performanceIndex}%
    * **Goals Defined:** ${totalGoals} (${completedGoals} fully completed)
    * **Timeliness:** ${score.timelinessScore}%
    
    Ask me something like:
    - *"How is my score calculated?"*
    - *"Suggest a new goal"*
    - *"Am I at risk of burnout?"*
    - *"Show my blocked tasks"*`;
  }
};

