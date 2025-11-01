
import React, { useState } from 'react';
import { Complaint, ComplaintStatus, Department } from '../types';
import { BoltIcon, CheckCircleIcon, ClockIcon, CogIcon, QuestionMarkCircleIcon, WrenchScrewdriverIcon, XCircleIcon } from './icons';


interface DepartmentPortalProps {
  complaints: Complaint[];
  departments: Department[];
  updateComplaintStatus: (id: string, status: ComplaintStatus, remark: string) => void;
}

const statusConfig = {
    [ComplaintStatus.Pending]: { icon: ClockIcon, color: 'text-yellow-500 bg-yellow-100', label: 'Pending' },
    [ComplaintStatus.InProgress]: { icon: CogIcon, color: 'text-blue-500 bg-blue-100', label: 'In Progress' },
    [ComplaintStatus.Resolved]: { icon: CheckCircleIcon, color: 'text-green-500 bg-green-100', label: 'Resolved' },
    [ComplaintStatus.Rejected]: { icon: XCircleIcon, color: 'text-red-500 bg-red-100', label: 'Rejected' },
};

const categoryConfig = {
    [ComplaintStatus.Pending]: { icon: ClockIcon, color: 'border-yellow-500' },
    [ComplaintStatus.InProgress]: { icon: CogIcon, color: 'border-blue-500' },
    [ComplaintStatus.Resolved]: { icon: CheckCircleIcon, color: 'border-green-500' },
    [ComplaintStatus.Rejected]: { icon: XCircleIcon, color: 'border-red-500' },
};

const ComplaintCard: React.FC<{ complaint: Complaint; onUpdate: (complaint: Complaint) => void }> = ({ complaint, onUpdate }) => {
    const CategoryIcon = complaint.category === 'Electrical' ? BoltIcon : complaint.category === 'Civil' ? WrenchScrewdriverIcon : QuestionMarkCircleIcon;
    return (
        <div className={`bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 ${categoryConfig[complaint.status].color}`}>
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Customer: {complaint.customerName}</p>
                    <p className="font-bold text-gray-800 dark:text-white">{complaint.complaintText}</p>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium">
                    <CategoryIcon className="w-5 h-5 text-gray-500"/>
                </div>
            </div>
            <div className="mt-4 flex justify-between items-center">
                <div className={`flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full ${statusConfig[complaint.status].color}`}>
                    {React.createElement(statusConfig[complaint.status].icon, { className: "w-4 h-4" })}
                    <span>{complaint.status}</span>
                </div>
                <button onClick={() => onUpdate(complaint)} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white text-sm rounded-md hover:bg-gray-300 dark:hover:bg-gray-600">Update</button>
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-2">ID: {complaint.id}</div>
        </div>
    );
};

const UpdateStatusModal: React.FC<{ 
    complaint: Complaint | null; 
    onClose: () => void; 
    onSave: (id: string, status: ComplaintStatus, remark: string) => void; 
}> = ({ complaint, onClose, onSave }) => {
    const [status, setStatus] = useState<ComplaintStatus>(complaint?.status || ComplaintStatus.Pending);
    const [remark, setRemark] = useState('');

    if (!complaint) return null;

    const handleSave = () => {
        onSave(complaint.id, status, remark);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Update Complaint #{complaint.id}</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4">{complaint.complaintText}</p>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Status</label>
                        <select
                            id="status"
                            value={status}
                            onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                            className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
                        >
                            {Object.values(ComplaintStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="remark" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Add Remark (Optional)</label>
                        <textarea
                            id="remark"
                            rows={3}
                            value={remark}
                            onChange={(e) => setRemark(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save Changes</button>
                </div>
            </div>
        </div>
    );
};

export const DepartmentPortal: React.FC<DepartmentPortalProps> = ({ complaints, departments, updateComplaintStatus }) => {
  const [selectedDeptId, setSelectedDeptId] = useState<string>(departments[0]?.id || '');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  const filteredComplaints = complaints.filter(c => c.assignedDepartmentId === selectedDeptId);
  const openComplaints = filteredComplaints.filter(c => c.status !== ComplaintStatus.Resolved && c.status !== ComplaintStatus.Rejected);
  const closedComplaints = filteredComplaints.filter(c => c.status === ComplaintStatus.Resolved || c.status === ComplaintStatus.Rejected);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <label htmlFor="department" className="font-medium text-gray-700 dark:text-gray-300">Select Department:</label>
        <select
          id="department"
          value={selectedDeptId}
          onChange={(e) => setSelectedDeptId(e.target.value)}
          className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
        >
          {departments.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
        </select>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-3">Open Complaints ({openComplaints.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {openComplaints.length > 0 ? (
            openComplaints.map(c => <ComplaintCard key={c.id} complaint={c} onUpdate={setSelectedComplaint} />)
          ) : (
            <p className="text-gray-500 dark:text-gray-400 md:col-span-2 lg:col-span-3">No open complaints for this department.</p>
          )}
        </div>
      </div>
       <div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-3">Closed Complaints ({closedComplaints.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {closedComplaints.length > 0 ? (
            closedComplaints.map(c => <ComplaintCard key={c.id} complaint={c} onUpdate={setSelectedComplaint} />)
          ) : (
            <p className="text-gray-500 dark:text-gray-400 md:col-span-2 lg:col-span-3">No closed complaints for this department.</p>
          )}
        </div>
      </div>
      
      {selectedComplaint && (
        <UpdateStatusModal 
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          onSave={updateComplaintStatus}
        />
      )}
    </div>
  );
};
