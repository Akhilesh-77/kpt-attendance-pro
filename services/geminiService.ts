
import { GoogleGenAI } from "@google/genai";
import { Student, AttendanceRecord, Branch } from '../types';

export const getAttendanceInsights = async (
  students: Student[], 
  attendance: AttendanceRecord[], 
  branch?: Branch
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Prepare a brief summary of the data for the AI
  const stats = students.map(s => {
    const records = attendance.filter(a => a.studentId === s.id);
    const present = records.filter(r => r.status === 'P').length;
    const total = records.length;
    const perc = total > 0 ? (present / total) * 100 : 0;
    return { name: s.name, perc: perc.toFixed(1) + '%' };
  });

  const prompt = `
    Context: Attendance Management System for KPT Mangalore.
    Branch: ${branch || 'All Branches'}
    Current Data: ${JSON.stringify(stats.slice(0, 20))}
    
    Task: Provide a short professional summary (max 3 sentences) of the attendance situation. 
    Highlight if any action is needed for students below 75%.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("AI Insights Error:", error);
    return "AI insights currently unavailable. Please check the data manually.";
  }
};
