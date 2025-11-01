
import { GoogleGenAI } from "@google/genai";
import { Complaint, ComplaintCategory, Department } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const suggestDepartmentForComplaint = async (complaintText: string, departments: Department[]): Promise<string | null> => {
  try {
    const departmentNames = departments.map(d => d.name).join(', ');
    const prompt = `You are an expert facilities manager. Based on the following user complaint, which department should it be assigned to? The available departments are: ${departmentNames}. If it doesn't clearly fit, respond with "null". Respond with only the department name or "null". Complaint: "${complaintText}"`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const suggestedDeptName = response.text.trim();
    const foundDept = departments.find(d => d.name === suggestedDeptName);

    return foundDept ? foundDept.id : null;
  } catch (error) {
    console.error("Error suggesting department:", error);
    return null;
  }
};


export const summarizeOpenComplaints = async (complaints: Complaint[]): Promise<string> => {
  if (complaints.length === 0) {
    return "There are no open complaints to summarize.";
  }

  try {
    const complaintData = complaints.map(c => ({ 
      category: c.category, 
      text: c.complaintText,
      status: c.status
    }));

    const prompt = `You are an assistant to a colony manager. Summarize the following list of open complaints into a brief, easy-to-read report in markdown format. 
    Focus on:
    - The total number of open complaints.
    - A breakdown of complaints by category.
    - A breakdown of complaints by status ('Pending', 'In Progress').
    - Any recurring themes or urgent issues you notice.
    
    Complaints: ${JSON.stringify(complaintData)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error summarizing complaints:", error);
    return "Could not generate summary due to an error.";
  }
};
