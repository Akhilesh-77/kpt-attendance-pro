
import React, { useMemo, useState, useEffect } from 'react';
import { AppState, Branch, UserRole } from '../types';
import { 
  Users, 
  UserCheck, 
  UserMinus, 
  AlertTriangle, 
  BrainCircuit,
  TrendingUp,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { getAttendanceInsights } from '../services/geminiService';

interface DashboardProps {
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const stats = useMemo(() => {
    const totalStudents = state.students.length;
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = state.attendance.filter(a => a.date === today);
    const presentToday = todayAttendance.filter(a => a.status === 'P').length;
    const absentToday = todayAttendance.filter(a => a.status === 'A').length;

    const studentStats = state.students.map(s => {
      const records = state.attendance.filter(a => a.studentId === s.id);
      const present = records.filter(r => r.status === 'P').length;
      const total = records.length;
      return total > 0 ? (present / total) * 100 : 100;
    });

    const defaulters = studentStats.filter(perc => perc < 75).length;

    return { totalStudents, presentToday, absentToday, defaulters };
  }, [state.students, state.attendance]);

  const branchData = useMemo(() => {
    return Object.values(Branch).map(branch => {
      const branchStudents = state.students.filter(s => s.branch === branch);
      const studentIds = branchStudents.map(s => s.id);
      const branchRecords = state.attendance.filter(a => studentIds.includes(a.studentId));
      
      const present = branchRecords.filter(r => r.status === 'P').length;
      const total = branchRecords.length;
      const percentage = total > 0 ? (present / total) * 100 : 0;

      return {
        name: branch.split(' ')[0],
        fullName: branch,
        percentage: Math.round(percentage)
      };
    });
  }, [state.students, state.attendance]);

  const fetchInsights = async () => {
    setLoadingAi(true);
    try {
      const insight = await getAttendanceInsights(state.students, state.attendance, state.currentUser?.department);
      setAiInsight(insight || "Insight generation returned no results.");
    } catch (e) {
      setAiInsight("Failed to connect to AI engine.");
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'blue' },
          { label: 'Present Today', value: stats.presentToday, icon: UserCheck, color: 'emerald' },
          { label: 'Absent Today', value: stats.absentToday, icon: UserMinus, color: 'orange' },
          { label: 'Below 75%', value: stats.defaulters, icon: AlertTriangle, color: 'red' },
        ].map((item, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all cursor-default">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{item.label}</p>
                <h3 className="text-3xl font-bold mt-1 dark:text-white tracking-tight">{item.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${
                item.color === 'blue' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20' :
                item.color === 'emerald' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' :
                item.color === 'orange' ? 'bg-orange-50 text-orange-600 dark:bg-orange-900/20' :
                'bg-red-50 text-red-600 dark:bg-red-900/20'
              }`}>
                <item.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold flex items-center dark:text-white">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                Attendance Performance
              </h3>
              <p className="text-sm text-gray-500 mt-1">Breakdown by academic department</p>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} tick={{fill: '#9ca3af'}} />
                <YAxis fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} tick={{fill: '#9ca3af'}} unit="%" />
                <Tooltip 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="percentage" radius={[4, 4, 0, 0]} barSize={40}>
                  {branchData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.percentage < 75 ? '#ef4444' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights & Recent Activities */}
        <div className="space-y-8">
          <div className="bg-blue-600 rounded-2xl p-8 text-white shadow-xl shadow-blue-100 dark:shadow-none overflow-hidden relative group">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-700" />
            <div className="flex items-center space-x-3 mb-4 relative z-10">
              <BrainCircuit className="w-6 h-6 text-blue-200" />
              <h3 className="text-lg font-bold">AI Analytics</h3>
            </div>
            <div className="relative z-10">
              {aiInsight ? (
                <p className="text-sm leading-relaxed text-blue-50 font-medium">
                  {aiInsight}
                </p>
              ) : (
                <p className="text-sm text-blue-100 mb-6">
                  Generate intelligent summaries of current student attendance performance using Gemini AI.
                </p>
              )}
              <button 
                onClick={fetchInsights}
                disabled={loadingAi}
                className="w-full mt-6 bg-white text-blue-600 hover:bg-blue-50 py-3 rounded-xl font-bold transition-all flex items-center justify-center disabled:opacity-50 active:scale-95"
              >
                {loadingAi ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </span>
                ) : (
                  'Generate Insights'
                )}
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-bold mb-6 flex items-center dark:text-white">
              <Clock className="w-5 h-5 mr-2 text-gray-400" />
              System Activity
            </h3>
            <div className="space-y-6">
              {[
                { user: 'HOD CSE', action: 'Added 5 new students', time: '2h ago' },
                { user: 'Mr. Vignesh', action: 'Marked attendance - Sec A', time: '5h ago' },
                { user: 'Admin', action: 'Modified faculty privileges', time: '1d ago' },
              ].map((log, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <div className="w-2 h-2 mt-2 rounded-full bg-blue-500 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold dark:text-white leading-tight">{log.action}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{log.user} • {log.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
