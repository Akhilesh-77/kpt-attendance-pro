
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  PRINCIPAL = 'PRINCIPAL',
  HOD = 'HOD',
  FACULTY = 'FACULTY'
}

export enum Branch {
  CSE = 'Computer Science and Engineering',
  AUTO = 'Automobile Engineering',
  CHEM = 'Chemical Engineering',
  CIVIL = 'Civil Engineering',
  EC = 'Electronics and Communication Engineering',
  EE = 'Electrical and Electronics Engineering',
  MECH = 'Mechanical Engineering',
  POLY = 'Polymer Technology'
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
  name: string;
  department?: Branch;
  employeeId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  age: number;
  rollNo: string;
  registerNo: string;
  branch: Branch;
  semester: number;
  section: string;
}

export interface Faculty {
  id: string;
  name: string;
  employeeId: string;
  department: Branch;
  subjects: string[];
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // ISO format
  status: 'P' | 'A';
  subject: string;
  branch: Branch;
  semester: number;
}

export interface AppState {
  users: User[];
  students: Student[];
  faculty: Faculty[];
  attendance: AttendanceRecord[];
  currentUser: User | null;
  theme: 'light' | 'dark';
}
