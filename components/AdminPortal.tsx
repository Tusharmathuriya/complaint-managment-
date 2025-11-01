
import React, { useState } from 'react';
import { Complaint, ComplaintStatus, Department } from '../types';
import { summarizeOpenComplaints } from '../services/geminiService';
import { BoltIcon, WrenchScrewdriverIcon, QuestionMarkCircleIcon, ClockIcon, CogIcon, CheckCircleIcon, XCircleIcon } from './icons';

interface AdminPortalProps {
  complaints: Complaint[];
  departments: Department[];
  addDepartment: (name: string) => void;
  removeDepartment: (id: string) => void;
}

const statusConfig = {
    [ComplaintStatus.Pending]: { icon: ClockIcon, color: 'text-yellow-500', label: 'Pending' },
    [ComplaintStatus.InProgress]: { icon: CogIcon, color: 'text-blue-500', label: 'In Progress' },
    [ComplaintStatus.Resolved]: { icon: CheckCircleIcon, color: 'text-green-500', label: 'Resolved' },
    [ComplaintStatus.Rejected]: { icon: XCircleIcon, color: 'text-red-500', label: 'Rejected' },
};

const categoryConfig = {
    'Electrical': { icon: BoltIcon },
    'Civil': { icon: WrenchScrewdriverIcon },
    'Miscellaneous': { icon: QuestionMarkCircleIcon },
};

export const AdminPortal: React.FC<AdminPortalProps> = ({ complaints, departments, addDepartment, removeDepartment }) => {
  const [newDeptName, setNewDeptName] = useState('');
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDeptName.trim()) {
      addDepartment(newDeptName.trim());
      setNewDeptName('');
    }
  };

  const handleGenerateSummary = async () => {
    setIsSummarizing(true);
    setSummary('');
    const openComplaints = complaints.filter(c => c.status === ComplaintStatus.Pending || c.status === ComplaintStatus.InProgress);
    const result = await summarizeOpenComplaints(openComplaints);
    setSummary(result);
    setIsSummarizing(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        {/* AI Summary Section */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">AI Complaint Summary</h2>
            <button
                onClick={handleGenerateSummary}
                disabled={isSummarizing}
                className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors mb-4"
            >
                {isSummarizing ? 'Generating...' : 'Summarize Open Complaints'}
            </button>
            {isSummarizing && <div className="text-center text-gray-500 dark:text-gray-400">Generating summary with Gemini...</div>}
            {summary && (
                <div className="prose prose-sm dark:prose-invert max-w-none p-4 bg-gray-50 dark:bg-gray-700 rounded-md">
                   {summary.split('\n').map((line, index) => <p key={index}>{line.replace(/\*/g, '')}</p>)}
                </div>
            )}
        </div>

        {/* All Complaints List */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">All Complaints</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-6 py-3">ID</th>
                  <th scope="col" className="px-6 py-3">Category</th>
                  <th scope="col" className="px-6 py-3">Complaint</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Department</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => {
                  const StatusIcon = statusConfig[c.status].icon;
                  const CategoryIcon = categoryConfig[c.category].icon;
                  return (
                    <tr key={c.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                      <td className="px-6 py-4 font-mono text-xs">{c.id.substring(0, 8)}</td>
                      <td className="px-6 py-4">
                        <CategoryIcon className="w-5 h-5"/>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate">{c.complaintText}</td>
                      <td className="px-6 py-4">
                          <div className={`flex items-center gap-2 ${statusConfig[c.status].color}`}>
                            <StatusIcon className="w-4 h-4" />
                            <span>{c.status}</span>
                          </div>
                      </td>
                      <td className="px-6 py-4 text-xs">{departments.find(d => d.id === c.assignedDepartmentId)?.name || 'Unassigned'}</td>
                    </tr>
                )})}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Department Management */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-fit">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Manage Departments</h2>
        <form onSubmit={handleAddDepartment} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newDeptName}
            onChange={(e) => setNewDeptName(e.target.value)}
            placeholder="New department name"
            className="flex-grow bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
          />
          <button type="submit" className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">+</button>
        </form>
        <ul className="space-y-2">
          {departments.map(dept => (
            <li key={dept.id} className="flex justify-between items-center p-2 bg-gray-100 dark:bg-gray-700 rounded-md">
              <span className="text-gray-800 dark:text-gray-200">{dept.name}</span>
              <button onClick={() => removeDepartment(dept.id)} className="text-red-500 hover:text-red-700">
                &times;
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
