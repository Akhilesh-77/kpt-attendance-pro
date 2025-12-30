
import React, { useState, useMemo } from 'react';
import { User, UserRole, Branch } from '../types';
import { Key, ShieldAlert, UserPlus, Fingerprint, Trash2, Edit2, CheckCircle, XCircle } from 'lucide-react';

interface AdminPanelProps {
  users: User[];
  currentUser: User;
  onUpdate: (users: User[]) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ users, currentUser, onUpdate }) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  
  const [newUser, setNewUser] = useState<Partial<User>>({
    role: UserRole.FACULTY,
    isActive: true,
    department: undefined
  });

  const accessibleUsers = useMemo(() => {
    if (currentUser.role === UserRole.SUPER_ADMIN) return users;
    if (currentUser.role === UserRole.PRINCIPAL) {
      return users.filter(u => u.role === UserRole.HOD || u.role === UserRole.FACULTY);
    }
    return [];
  }, [users, currentUser]);

  const handleCreateUser = () => {
    if (!newUser.username || !newUser.name || !newUser.password) {
      alert("Please fill in all mandatory fields");
      return;
    }

    const createdUser: User = {
      ...newUser as User,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      isActive: true
    };

    onUpdate([...users, createdUser]);
    setIsAdding(false);
    setNewUser({ role: UserRole.FACULTY, isActive: true });
    alert("Account created successfully!");
  };

  const handlePasswordChange = () => {
    if (selectedUser && newPassword) {
      const updated = users.map(u => u.id === selectedUser.id ? { ...u, password: newPassword } : u);
      onUpdate(updated);
      setSelectedUser(null);
      setNewPassword('');
      alert('Password updated successfully!');
    }
  };

  const toggleUserStatus = (id: string) => {
    const updated = users.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u);
    onUpdate(updated);
  };

  const deleteUser = (id: string) => {
    if (window.confirm("Delete this account permanently?")) {
      onUpdate(users.filter(u => u.id !== id));
      if (selectedUser?.id === id) setSelectedUser(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-6 rounded-2xl flex items-start space-x-4">
        <ShieldAlert className="w-6 h-6 text-blue-600 flex-shrink-0" />
        <div>
          <h4 className="text-blue-800 dark:text-blue-400 font-bold">Account Authority Management</h4>
          <p className="text-sm text-blue-600 dark:text-blue-500/80 mt-1">
            As a {currentUser.role.replace('_', ' ')}, you can manage credentials for lower-tier staff. All actions are logged for security audits.
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-none hover:bg-blue-700 transition-all active:scale-95"
        >
          <UserPlus className="w-5 h-5" />
          <span>Create New Account</span>
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 w-full max-w-xl rounded-2xl shadow-2xl p-8 overflow-y-auto max-h-[90vh]">
            <h3 className="text-2xl font-bold mb-6 dark:text-white flex items-center">
              <UserPlus className="w-6 h-6 mr-2 text-blue-600" />
              New Staff Member
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Full Name</label>
                <input 
                  type="text" 
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  onChange={e => setNewUser({...newUser, name: e.target.value})}
                  placeholder="e.g. Dr. Jane Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Username</label>
                <input 
                  type="text" 
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  onChange={e => setNewUser({...newUser, username: e.target.value})}
                  placeholder="janesmith123"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Initial Password</label>
                <input 
                  type="password" 
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  onChange={e => setNewUser({...newUser, password: e.target.value})}
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">System Role</label>
                <select 
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})}
                  value={newUser.role}
                >
                  {currentUser.role === UserRole.SUPER_ADMIN && (
                    <>
                      <option value={UserRole.PRINCIPAL}>Principal</option>
                      <option value={UserRole.SUPER_ADMIN}>Super Admin</option>
                    </>
                  )}
                  <option value={UserRole.HOD}>Department Head (HOD)</option>
                  <option value={UserRole.FACULTY}>Faculty Member</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">Department (Optional)</label>
                <select 
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  onChange={e => setNewUser({...newUser, department: e.target.value as Branch})}
                >
                  <option value="">None / General</option>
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
                onClick={handleCreateUser} 
                className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 dark:shadow-none transition-all active:scale-95"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User List */}
        <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold flex items-center dark:text-white">
              <ShieldAlert className="w-5 h-5 mr-2 text-blue-600" />
              Staff Accounts ({accessibleUsers.length})
            </h3>
          </div>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
            {accessibleUsers.map((user) => (
              <div 
                key={user.id} 
                className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  selectedUser?.id === user.id 
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                    : 'border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
                onClick={() => setSelectedUser(user)}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${user.isActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-500'}`}>
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold dark:text-white flex items-center">
                      {user.name}
                      {!user.isActive && <span className="ml-2 text-[10px] bg-red-100 text-red-600 px-1.5 rounded uppercase">Suspended</span>}
                    </p>
                    <p className="text-xs text-gray-500 uppercase tracking-tighter">{user.role} • {user.username}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                   <button 
                    onClick={(e) => { e.stopPropagation(); toggleUserStatus(user.id); }}
                    title={user.isActive ? "Deactivate" : "Activate"}
                    className={`p-2 rounded-lg transition-colors ${user.isActive ? 'text-emerald-600 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-100'}`}
                  >
                    {user.isActive ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteUser(user.id); }}
                    className="p-2 text-red-400 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Password Reset / Action Panel */}
        <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm sticky top-32">
          <h3 className="text-lg font-bold mb-8 flex items-center dark:text-white">
            <Key className="w-5 h-5 mr-2 text-orange-600" />
            Security Actions
          </h3>
          {selectedUser ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <p className="text-xs font-bold text-gray-400 uppercase">Selected Account</p>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm font-bold dark:text-white">{selectedUser.name}</p>
                  <span className="text-[10px] font-mono bg-white dark:bg-gray-700 px-2 py-0.5 rounded shadow-sm text-gray-500">ID: {selectedUser.id}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">New Password</label>
                <div className="relative">
                  <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                    placeholder="Set a complex temporary password"
                  />
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="flex-1 py-4 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold rounded-xl transition-colors"
                >
                  Deselect
                </button>
                <button 
                  onClick={handlePasswordChange}
                  disabled={!newPassword}
                  className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 dark:shadow-none transition-all active:scale-95 disabled:opacity-50"
                >
                  Update Credentials
                </button>
              </div>
              <p className="text-[10px] text-center text-gray-400 mt-4">
                Account created on {new Date(selectedUser.createdAt).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center text-gray-500 bg-gray-50 dark:bg-gray-800/20 rounded-2xl border-2 border-dashed border-gray-100 dark:border-gray-800">
              <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 shadow-sm">
                <Key className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-sm font-medium px-8">Select a staff member from the list to update their security clearance or reset passwords.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
