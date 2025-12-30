
import React, { useState, useMemo } from 'react';
import { Student, AttendanceRecord, Branch, User, UserRole } from '../types';
import { Search, Calendar, Filter, CheckCircle, Save, Info } from 'lucide-react';

interface AttendancePageProps {
  students: Student[];
  attendance: AttendanceRecord[];
  currentUser: User;
  onUpdate: (attendance: AttendanceRecord[]) => void;
}

const AttendancePage: React.FC<AttendancePageProps> = ({ students, attendance, currentUser, onUpdate }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBranch, setSelectedBranch] = useState<Branch>(currentUser.department || Branch.CSE);
  const [selectedSemester, setSelectedSemester] = useState(1);
  const [selectedSubject, setSelectedSubject] = useState('');
  
  // Local state to hold marking before saving
  const [tempStatus, setTempStatus] = useState<Record<string, 'P' | 'A'>>({});

  const classStudents = useMemo(() => {
    return students.filter(s => s.branch === selectedBranch && s.semester === selectedSemester);
  }, [students, selectedBranch, selectedSemester]);

  const handleMarkAll = (status: 'P' | 'A') => {
    const next = { ...tempStatus };
    classStudents.forEach(s => {
      next[s.id] = status;
    });
    setTempStatus(next);
  };

  const handleToggle = (studentId: string) => {
    setTempStatus(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'P' ? 'A' : 'P'
    }));
  };

  const handleSave = () => {
    if (!selectedSubject) {
      alert('Please enter a subject name.');
      return;
    }

    const newRecords: AttendanceRecord[] = classStudents.map(s => ({
      id: `${s.id}-${date}-${selectedSubject}`,
      studentId: s.id,
      date,
      status: tempStatus[s.id] || 'P',
      subject: selectedSubject,
      branch: selectedBranch,
      semester: selectedSemester
    }));

    // Simple strategy: Replace existing records for same date/subject if they exist
    const filteredOld = attendance.filter(a => !(a.date === date && a.subject === selectedSubject));
    onUpdate([...filteredOld, ...newRecords]);
    alert('Attendance saved successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="date" 
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Branch</label>
            <select 
              value={selectedBranch}
              onChange={e => setSelectedBranch(e.target.value as Branch)}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            >
              {Object.values(Branch).map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Semester</label>
            <select 
              value={selectedSemester}
              onChange={e => setSelectedSemester(parseInt(e.target.value))}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            >
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Subject</label>
            <input 
              type="text"
              placeholder="e.g. Mathematics"
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => handleMarkAll('P')}
            className="px-4 py-2 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 rounded-xl text-sm font-bold hover:bg-emerald-100 transition-colors"
          >
            Mark All Present
          </button>
          <button 
            onClick={() => handleMarkAll('A')}
            className="px-4 py-2 bg-red-50 text-red-600 dark:bg-red-900/20 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors"
          >
            Mark All Absent
          </button>
        </div>

        <button 
          onClick={handleSave}
          className="w-full sm:w-auto flex items-center justify-center space-x-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-none hover:bg-blue-700 transition-all"
        >
          <Save className="w-5 h-5" />
          <span>Save Attendance</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50 border-b dark:border-gray-800">
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Roll No</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Student Name</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {classStudents.map(student => (
              <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="px-6 py-4 text-sm font-semibold dark:text-white">{student.rollNo}</td>
                <td className="px-6 py-4 text-sm font-bold dark:text-white">{student.name}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center">
                    <button 
                      onClick={() => handleToggle(student.id)}
                      className={`relative w-24 h-10 rounded-full transition-all duration-300 overflow-hidden border-2 ${
                        (tempStatus[student.id] || 'P') === 'P' 
                        ? 'bg-emerald-500 border-emerald-500' 
                        : 'bg-red-500 border-red-500'
                      }`}
                    >
                      <div className={`absolute top-1 bottom-1 w-8 bg-white rounded-full transition-all duration-300 flex items-center justify-center shadow-md ${
                        (tempStatus[student.id] || 'P') === 'P' ? 'left-1' : 'left-[calc(100%-2.25rem)]'
                      }`}>
                        <span className={`text-[10px] font-bold ${
                          (tempStatus[student.id] || 'P') === 'P' ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {tempStatus[student.id] || 'P'}
                        </span>
                      </div>
                      <span className={`text-xs font-bold text-white px-2 ${(tempStatus[student.id] || 'P') === 'P' ? 'ml-6' : 'mr-6'}`}>
                        {(tempStatus[student.id] || 'P') === 'P' ? 'PRESENT' : 'ABSENT'}
                      </span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {classStudents.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <Info className="w-10 h-10 mx-auto mb-4 opacity-20" />
                  No students found for this class and semester.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendancePage;
