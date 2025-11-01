
import React, { useState } from 'react';
import { Complaint, ComplaintCategory, ComplaintStatus, Department } from '../types';
import { suggestDepartmentForComplaint } from '../services/geminiService';
import { BoltIcon, CheckCircleIcon, ClockIcon, CogIcon, QuestionMarkCircleIcon, WrenchScrewdriverIcon, XCircleIcon } from './icons';

interface CustomerPortalProps {
  complaints: Complaint[];
  departments: Department[];
  addComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'remarks' | 'status'>) => void;
  customerName: string; // Simulate a logged-in user
}

const statusConfig = {
    [ComplaintStatus.Pending]: { icon: ClockIcon, color: 'text-yellow-500 bg-yellow-100', label: 'Pending' },
    [ComplaintStatus.InProgress]: { icon: CogIcon, color: 'text-blue-500 bg-blue-100', label: 'In Progress' },
    [ComplaintStatus.Resolved]: { icon: CheckCircleIcon, color: 'text-green-500 bg-green-100', label: 'Resolved' },
    [ComplaintStatus.Rejected]: { icon: XCircleIcon, color: 'text-red-500 bg-red-100', label: 'Rejected' },
};

const categoryConfig = {
    [ComplaintCategory.Electrical]: { icon: BoltIcon, color: 'text-yellow-600' },
    [ComplaintCategory.Civil]: { icon: WrenchScrewdriverIcon, color: 'text-gray-600' },
    [ComplaintCategory.Miscellaneous]: { icon: QuestionMarkCircleIcon, color: 'text-purple-600' },
};

export const CustomerPortal: React.FC<CustomerPortalProps> = ({ complaints, departments, addComplaint, customerName }) => {
  const [newComplaintText, setNewComplaintText] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>(ComplaintCategory.Miscellaneous);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const customerComplaints = complaints.filter(c => c.customerName === customerName);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplaintText.trim()) return;

    setIsSubmitting(true);
    let assignedDepartmentId: string | null = null;

    if (category === ComplaintCategory.Electrical) {
        assignedDepartmentId = departments.find(d => d.name.toLowerCase().includes('electrical'))?.id || null;
    } else if (category === ComplaintCategory.Civil) {
        assignedDepartmentId = departments.find(d => d.name.toLowerCase().includes('civil'))?.id || null;
    } else {
        // Use AI to suggest for miscellaneous
        assignedDepartmentId = await suggestDepartmentForComplaint(newComplaintText, departments);
    }
    
    addComplaint({
      customerName,
      complaintText: newComplaintText,
      category,
      assignedDepartmentId,
    });

    setNewComplaintText('');
    setCategory(ComplaintCategory.Miscellaneous);
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">File a New Complaint</h2>
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
              className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
            >
              {Object.values(ComplaintCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="complaintText" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Describe your issue</label>
            <textarea
              id="complaintText"
              rows={4}
              value={newComplaintText}
              onChange={(e) => setNewComplaintText(e.target.value)}
              placeholder="e.g., The streetlight outside my house is not working."
              className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">My Complaints</h2>
        <div className="space-y-4">
          {customerComplaints.length > 0 ? (
            customerComplaints.map(complaint => {
              const StatusIcon = statusConfig[complaint.status].icon;
              const CategoryIcon = categoryConfig[complaint.category].icon;

              return (
              <div key={complaint.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                        <CategoryIcon className={`w-5 h-5 ${categoryConfig[complaint.category].color}`} />
                        <p className="font-bold text-gray-800 dark:text-white">{complaint.category}</p>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">{complaint.complaintText}</p>
                  </div>
                  <div className={`flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full ${statusConfig[complaint.status].color}`}>
                    <StatusIcon className="w-4 h-4" />
                    <span>{statusConfig[complaint.status].label}</span>
                  </div>
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500 mt-4">
                  <span>ID: {complaint.id}</span> | <span>Filed on: {complaint.createdAt.toLocaleDateString()}</span>
                </div>
              </div>
            )})
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 py-4">You have not filed any complaints yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};
