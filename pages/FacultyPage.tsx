
import React, { useState } from 'react';
import { Faculty, Branch } from '../types';
import { Plus, Trash2, Edit2, Shield, Mail } from 'lucide-react';

interface FacultyPageProps {
  faculty: Faculty[];
  onUpdate: (faculty: Faculty[]) => void;
}

const FacultyPage: React.FC<FacultyPageProps> = ({ faculty, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newFaculty, setNewFaculty] = useState<Partial<Faculty>>({
    department: Branch.CSE,
    subjects: []
  });

  const handleAdd = () => {
    if (newFaculty.name && newFaculty.employeeId) {
      onUpdate([...faculty, { ...newFaculty, id: Date.now().toString() } as Faculty]);
      setIsAdding(false);
      setNewFaculty({ department: Branch.CSE, subjects: [] });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-none hover:bg-blue-700 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Add Faculty</span>
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-2xl shadow-2xl p-8">
            <h3 className="text-xl font-bold mb-6 dark:text-white">Add Faculty Member</h3>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Name</label>
                <input 
                  type="text" 
                  value={newFaculty.name || ''} 
                  onChange={e => setNewFaculty({...newFaculty, name: e.target.value})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Employee ID</label>
                <input 
                  type="text" 
                  value={newFaculty.employeeId || ''} 
                  onChange={e => setNewFaculty({...newFaculty, employeeId: e.target.value})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Department</label>
                <select 
                  value={newFaculty.department} 
                  onChange={e => setNewFaculty({...newFaculty, department: e.target.value as Branch})}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                >
                  {Object.values(Branch).map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setIsAdding(false)} 
                className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold rounded-xl"
              >
                Cancel
              </button>
              <button 
                onClick={handleAdd} 
                className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl"
              >
                Add Member
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {faculty.map((f) => (
          <div key={f.id} className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm group hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center font-bold text-xl">
                {f.name.charAt(0)}
              </div>
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onUpdate(faculty.filter(item => item.id !== f.id))}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <h4 className="text-lg font-bold dark:text-white mb-1">{f.name}</h4>
            <p className="text-xs font-semibold text-blue-600 mb-4">{f.department}</p>
            
            <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center">
                <Shield className="w-4 h-4 mr-2" />
                <span>ID: {f.employeeId}</span>
              </div>
              <div className="flex items-center">
                <Mail className="w-4 h-4 mr-2" />
                <span>{f.name.toLowerCase().replace(' ', '.')}@kpt.edu</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs font-bold text-gray-400 uppercase mb-2">Subjects Handled</p>
              <div className="flex flex-wrap gap-2">
                {f.subjects.length > 0 ? f.subjects.map((sub, idx) => (
                  <span key={idx} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-md text-[10px] font-bold text-gray-600 dark:text-gray-400">
                    {sub}
                  </span>
                )) : <span className="text-xs italic text-gray-400">No subjects assigned</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FacultyPage;
