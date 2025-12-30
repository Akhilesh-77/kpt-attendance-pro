
import { UserRole, Branch, User, Student, Faculty, AttendanceRecord } from './types';

const STORAGE_KEY = 'kpt_attendance_db_v2';

const INITIAL_DATA = {
  users: [
    { 
      id: '1', 
      username: 'admin', 
      password: 'password123', 
      role: UserRole.SUPER_ADMIN, 
      name: 'System Admin', 
      isActive: true, 
      createdAt: new Date().toISOString() 
    },
    { 
      id: '2', 
      username: 'principal', 
      password: 'password123', 
      role: UserRole.PRINCIPAL, 
      name: 'Dr. Ramesh Kumar', 
      isActive: true, 
      createdAt: new Date().toISOString() 
    },
    { 
      id: '3', 
      username: 'hod_cse', 
      password: 'password123', 
      role: UserRole.HOD, 
      name: 'Prof. Sarah J', 
      department: Branch.CSE, 
      isActive: true, 
      createdAt: new Date().toISOString() 
    },
    { 
      id: '4', 
      username: 'faculty_cse', 
      password: 'password123', 
      role: UserRole.FACULTY, 
      name: 'Mr. Vignesh', 
      department: Branch.CSE, 
      employeeId: 'KPT001', 
      isActive: true, 
      createdAt: new Date().toISOString() 
    }
  ],
  students: [
    { id: 's1', name: 'John Doe', age: 20, rollNo: 'CSE001', registerNo: 'REG001', branch: Branch.CSE, semester: 5, section: 'A' },
    { id: 's2', name: 'Jane Smith', age: 21, rollNo: 'CSE002', registerNo: 'REG002', branch: Branch.CSE, semester: 5, section: 'A' },
    { id: 's3', name: 'Bob Johnson', age: 19, rollNo: 'MECH001', registerNo: 'REG003', branch: Branch.MECH, semester: 3, section: 'B' },
    { id: 's4', name: 'Alice Williams', age: 20, rollNo: 'CIVIL001', registerNo: 'REG004', branch: Branch.CIVIL, semester: 5, section: 'A' },
  ],
  faculty: [
    { id: 'f1', name: 'Mr. Vignesh', employeeId: 'KPT001', department: Branch.CSE, subjects: ['Data Structures', 'C Programming'] }
  ],
  attendance: []
};

export const getDB = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : INITIAL_DATA;
};

export const saveDB = (data: any) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};
