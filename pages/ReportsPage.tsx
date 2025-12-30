
import React, { useMemo, useState } from 'react';
import { Student, AttendanceRecord, Branch } from '../types';
import { Download, Search, Filter, AlertCircle, FileText } from 'lucide-react';

interface ReportsPageProps {
  students: Student[];
  attendance: AttendanceRecord[];
}

const ReportsPage: React.FC<ReportsPageProps> = ({ students, attendance }) => {
  const [branchFilter, setBranchFilter] = useState<string>('');
  const [defaulterOnly, setDefaulterOnly] = useState(false);

  const reportData = useMemo(() => {
    let list = students.map(s => {
      const records = attendance.filter(a => a.studentId === s.id);
      const present = records.filter(r => r.status === 'P').length;
      const total = records.length;
      const percentage = total > 0 ? (present / total) * 100 : 100;

      return {
        ...s,
        totalClasses: total,
        presentClasses: present,
        percentage
      };
    });

    if (branchFilter) {
      list = list.filter(s => s.branch === branchFilter);
    }
    if (defaulterOnly) {
      list = list.filter(s => s.percentage < 75);
    }

    return list;
  }, [students, attendance, branchFilter, defaulterOnly]);

  const handleExportCSV = () => {
    const headers = ['Roll No', 'Name', 'Branch', 'Sem', 'Total Classes', 'Present', 'Percentage'];
    const rows = reportData.map(s => [
      s.rollNo,
      s.name,
      s.branch.split(' ')[0],
      s.semester,
      s.totalClasses,
      s.presentClasses,
      `${s.percentage.toFixed(1)}%`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `KPT_Attendance_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="px-4 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-blue-500 dark:text-white"
          >
            <option value="">All Branches</option>
            {Object.values(Branch).map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          
          <label className="flex items-center space-x-3 cursor-pointer">
            <div className={`relative w-12 h-6 rounded-full transition-colors ${defaulterOnly ? 'bg-red-500' : 'bg-gray-200 dark:bg-gray-800'}`}>
              <input 
                type="checkbox" 
                className="sr-only" 
                checked={defaulterOnly} 
                onChange={() => setDefaulterOnly(!defaulterOnly)} 
              />
              <div className={`absolute top-1 bottom-1 w-4 bg-white rounded-full transition-all ${defaulterOnly ? 'left-7' : 'left-1'}`} />
            </div>
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Below 75% only</span>
          </label>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 dark:shadow-none hover:bg-emerald-700 transition-all"
        >
          <Download className="w-5 h-5" />
          <span>Export Excel (CSV)</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b dark:border-gray-800">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Student Details</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Branch & Sem</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Attendance</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Progress</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {reportData.map((student) => (
                <tr key={student.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${student.percentage < 75 ? 'bg-red-50/30 dark:bg-red-900/10' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold dark:text-white">{student.name}</span>
                      <span className="text-xs text-gray-500">{student.rollNo}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{student.branch.split(' ')[0]}</span>
                      <span className="text-[10px] text-gray-400">Semester {student.semester}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold dark:text-white">
                      {student.presentClasses} / {student.totalClasses}
                    </div>
                  </td>
                  <td className="px-6 py-4 min-w-[150px]">
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${student.percentage < 75 ? 'bg-red-500' : 'bg-emerald-500'}`}
                          style={{ width: `${student.percentage}%` }}
                        />
                      </div>
                      <span className={`text-sm font-bold ${student.percentage < 75 ? 'text-red-500' : 'text-emerald-500'}`}>
                        {Math.round(student.percentage)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {student.percentage < 75 ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Shortage
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                        Regular
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    <FileText className="w-10 h-10 mx-auto mb-4 opacity-20" />
                    No records found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
