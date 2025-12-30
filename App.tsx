
import React, { useState, useEffect, useMemo } from 'react';
import { AppState, User, Student, Faculty, AttendanceRecord, UserRole, Branch } from './types';
import { getDB, saveDB } from './db';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import StudentsPage from './pages/StudentsPage';
import FacultyPage from './pages/FacultyPage';
import AttendancePage from './pages/AttendancePage';
import ReportsPage from './pages/ReportsPage';
import AdminPanel from './pages/AdminPanel';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const db = getDB();
    return {
      ...db,
      currentUser: null,
      theme: (localStorage.getItem('theme') as 'light' | 'dark') || 'light'
    };
  });

  const [activeView, setActiveView] = useState('dashboard');

  useEffect(() => {
    const { users, students, faculty, attendance } = state;
    saveDB({ users, students, faculty, attendance });
  }, [state.users, state.students, state.faculty, state.attendance]);

  useEffect(() => {
    localStorage.setItem('theme', state.theme);
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  const handleLogin = (user: User) => {
    setState(prev => ({ ...prev, currentUser: user }));
    setActiveView('dashboard');
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
    setActiveView('dashboard');
  };

  const toggleTheme = () => {
    setState(prev => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  // Helper to ensure components only get relevant data based on user role
  const getAuthorizedData = useMemo(() => {
    if (!state.currentUser) return null;
    
    let filteredStudents = state.students;
    let filteredFaculty = state.faculty;

    if (state.currentUser.role === UserRole.HOD && state.currentUser.department) {
      filteredStudents = state.students.filter(s => s.branch === state.currentUser?.department);
      filteredFaculty = state.faculty.filter(f => f.department === state.currentUser?.department);
    }

    return { filteredStudents, filteredFaculty };
  }, [state.currentUser, state.students, state.faculty]);

  const renderContent = () => {
    // If no user is logged in, the ONLY thing visible is the login page.
    if (!state.currentUser) return <LoginPage onLogin={handleLogin} users={state.users} />;

    const authData = getAuthorizedData;

    switch (activeView) {
      case 'dashboard':
        return <Dashboard state={state} />;
      case 'students':
        // HODs see department students, Principals see all. Faculty don't have this tab.
        return (
          <StudentsPage 
            students={authData?.filteredStudents || []} 
            currentUser={state.currentUser}
            onUpdate={(students) => {
                // If HOD, merge back with global student list
                if (state.currentUser?.role === UserRole.HOD) {
                    const otherStudents = state.students.filter(s => s.branch !== state.currentUser?.department);
                    setState(p => ({ ...p, students: [...otherStudents, ...students] }));
                } else {
                    setState(p => ({ ...p, students }));
                }
            }}
          />
        );
      case 'faculty':
        return (
          <FacultyPage 
            faculty={authData?.filteredFaculty || []} 
            onUpdate={(faculty) => {
                if (state.currentUser?.role === UserRole.HOD) {
                    const otherFaculty = state.faculty.filter(f => f.department !== state.currentUser?.department);
                    setState(p => ({ ...p, faculty: [...otherFaculty, ...faculty] }));
                } else {
                    setState(p => ({ ...p, faculty }));
                }
            }}
          />
        );
      case 'attendance':
        return (
          <AttendancePage 
            students={authData?.filteredStudents || []}
            attendance={state.attendance}
            currentUser={state.currentUser}
            onUpdate={(attendance) => setState(p => ({ ...p, attendance }))}
          />
        );
      case 'reports':
        return <ReportsPage students={authData?.filteredStudents || []} attendance={state.attendance} />;
      case 'settings':
        // Account management for Super Admin and Principal
        return (
          <AdminPanel 
            users={state.users}
            currentUser={state.currentUser}
            onUpdate={(users) => setState(p => ({ ...p, users }))}
          />
        );
      default:
        return <Dashboard state={state} />;
    }
  };

  return (
    <Layout 
      currentUser={state.currentUser} 
      onLogout={handleLogout} 
      theme={state.theme} 
      toggleTheme={toggleTheme}
      activeView={activeView}
      setActiveView={setActiveView}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
