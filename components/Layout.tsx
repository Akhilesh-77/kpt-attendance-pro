
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  CalendarCheck, 
  FileBarChart, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Sun,
  Moon,
  School,
  ShieldCheck
} from 'lucide-react';
import { UserRole, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  onLogout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  onLogout, 
  theme, 
  toggleTheme,
  activeView,
  setActiveView
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.HOD, UserRole.FACULTY] },
    { id: 'students', label: 'Students', icon: GraduationCap, roles: [UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.HOD] },
    { id: 'faculty', label: 'Faculty Profiles', icon: Users, roles: [UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.HOD] },
    { id: 'attendance', label: 'Mark Attendance', icon: CalendarCheck, roles: [UserRole.FACULTY, UserRole.HOD, UserRole.SUPER_ADMIN] },
    { id: 'reports', label: 'Reports', icon: FileBarChart, roles: [UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.HOD, UserRole.FACULTY] },
    { id: 'settings', label: 'User Accounts', icon: Settings, roles: [UserRole.SUPER_ADMIN, UserRole.PRINCIPAL] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(currentUser.role));

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 flex items-center space-x-3">
        <div className="p-2 bg-blue-600 rounded-lg">
          <School className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight dark:text-white">KPT Mangalore</h1>
          <p className="text-xs text-gray-500 font-medium">Academic Portal</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {filteredItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveView(item.id);
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeView === item.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center space-x-3 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl mb-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 font-bold border-2 border-white dark:border-gray-700">
            {currentUser.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate dark:text-white">{currentUser.name}</p>
            <div className="flex items-center space-x-1">
              <ShieldCheck className="w-3 h-3 text-blue-500" />
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">
                {currentUser.role.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors font-semibold"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'dark bg-gray-950' : 'bg-gray-50'}`}>
      <div className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-gray-900 border-b dark:border-gray-800">
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-gray-500">
          <Menu className="w-6 h-6" />
        </button>
        <span className="font-bold dark:text-white">KPT Attendance</span>
        <button onClick={toggleTheme} className="p-2 text-gray-500">
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
      </div>

      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:flex lg:flex-col bg-white dark:bg-gray-900 border-r dark:border-gray-800 z-50">
        <SidebarContent />
      </aside>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white dark:bg-gray-900 shadow-2xl transition-transform animate-in slide-in-from-left duration-300">
            <SidebarContent />
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-500"
            >
              <X className="w-6 h-6" />
            </button>
          </aside>
        </div>
      )}

      <main className="lg:pl-72 flex flex-col min-h-screen">
        <header className="hidden lg:flex items-center justify-between px-8 py-5 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-40 border-b dark:border-gray-800">
          <div>
            <h2 className="text-xl font-bold dark:text-white capitalize tracking-tight">
              {activeView.replace('-', ' ')}
            </h2>
            {currentUser.department && (
              <p className="text-xs text-blue-600 font-bold">{currentUser.department}</p>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 transition-colors shadow-sm"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
