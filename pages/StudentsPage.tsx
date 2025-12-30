
import React, { useState, useMemo } from 'react';
import { Student, Branch, User, UserRole } from '../types';
import { Plus, Search, Filter, Edit2, Trash2, X, Check } from 'lucide-react';

interface StudentsPageProps {
  students: Student[];
  currentUser: User;
  onUpdate: (students: Student[]) => void;
}

const StudentsPage: React.FC<StudentsPageProps> = ({ students, currentUser, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    branch: currentUser.department || Branch.CSE,
    semester: 1,
    section: 'A'
  });

  const filteredStudents = useMemo(() => {
    let list = students;
    if (currentUser.role === UserRole.HOD && currentUser.department) {
      list = list.filter(s => s.branch === currentUser.department);
    }
    if (branchFilter) {
      list = list.filter(s => s.branch === branchFilter);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(s => 
        s.name.toLowerCase().includes(term) || 
        s.rollNo.toLowerCase().includes(term) ||
        s.registerNo.toLowerCase().includes(term)
      );
    }
    return list;
  }, [students, searchTerm, branchFilter, currentUser]);

  const handleAdd = () => {
    if (newStudent.name && newStudent.rollNo) {
      onUpdate([...students, { ...newStudent, id: Date.now().toString() } as Student]);
      setIsAdding(false);
      setNewStudent({ branch: currentUser.department || Branch.CSE, semester: 1, section: 'A' });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      onUpdate(students.filter(s => s.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, roll no, or register no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-blue-500 dark:text-white"
          />
        </div>

        <div className="flex items-center space-x-3">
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
          
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-none hover:bg-blue-700 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold mb-6 dark:text-white">Add New Student</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="col-span-2">
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Full Name</label>
                <input 
                  type="text" 
                  value={newStudent.name || ''} 
                  onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Roll Number</label>
                <input 
                  type="text" 
                  value={newStudent.rollNo || ''} 
                  onChange={e => setNewStudent({...newStudent, rollNo: e.target.value})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Register Number</label>
                <input 
                  type="text" 
                  value={newStudent.registerNo || ''} 
                  onChange={e => setNewStudent({...newStudent, registerNo: e.target.value})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Age</label>
                <input 
                  type="number" 
                  value={newStudent.age || ''} 
                  onChange={e => setNewStudent({...newStudent, age: parseInt(e.target.value)})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Semester</label>
                <input 
                  type="number" 
                  min="1" max="8"
                  value={newStudent.semester || 1} 
                  onChange={e => setNewStudent({...newStudent, semester: parseInt(e.target.value)})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Branch</label>
                <select 
                  value={newStudent.branch} 
                  onChange={e => setNewStudent({...newStudent, branch: e.target.value as Branch})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                >
                  {Object.values(Branch).map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setIsAdding(false)} 
                className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAdd} 
                className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 dark:shadow-none transition-all"
              >
                Save Student
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b dark:border-gray-800">
                <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Roll No</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Student Name</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Branch</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Sem</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-semibold dark:text-white">{student.rollNo}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold dark:text-white">{student.name}</span>
                      <span className="text-xs text-gray-500">{student.registerNo}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{student.branch.split(' ')[0]}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{student.semester}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(student.id)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No students found matching your search.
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

export default StudentsPage;
