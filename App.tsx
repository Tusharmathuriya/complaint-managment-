
import React, { useState } from 'react';
import { Complaint, ComplaintCategory, ComplaintStatus, Department, UserRole } from './types';
import { CustomerPortal } from './components/CustomerPortal';
import { DepartmentPortal } from './components/DepartmentPortal';
import { AdminPortal } from './components/AdminPortal';

// --- MOCK DATA ---
const initialDepartments: Department[] = [
  { id: 'dept-1', name: 'Electrical Department' },
  { id: 'dept-2', name: 'Civil Department' },
];

const initialComplaints: Complaint[] = [
  {
    id: 'comp-101',
    customerName: 'John Doe',
    complaintText: 'Frequent power cuts in Block A.',
    category: ComplaintCategory.Electrical,
    assignedDepartmentId: 'dept-1',
    status: ComplaintStatus.InProgress,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    remarks: ['Team dispatched to check the transformer.'],
  },
  {
    id: 'comp-102',
    customerName: 'Jane Smith',
    complaintText: 'Water leakage from the park fountain.',
    category: ComplaintCategory.Civil,
    assignedDepartmentId: 'dept-2',
    status: ComplaintStatus.Pending,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    remarks: [],
  },
  {
    id: 'comp-103',
    customerName: 'John Doe',
    complaintText: 'Broken swing in the children\'s play area.',
    category: ComplaintCategory.Miscellaneous,
    assignedDepartmentId: 'dept-2',
    status: ComplaintStatus.Resolved,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    remarks: ['Swing has been repaired and is safe for use.'],
  },
];
// --- END MOCK DATA ---

const Header: React.FC<{
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
}> = ({ userRole, setUserRole }) => (
  <header className="bg-white dark:bg-gray-800 shadow-md mb-8">
    <div className="container mx-auto px-4 py-4 flex justify-between items-center">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Colony Complaint System</h1>
      <div className="flex items-center gap-2">
        <label htmlFor="userRole" className="text-sm font-medium text-gray-600 dark:text-gray-300">Viewing as:</label>
        <select
          id="userRole"
          value={userRole}
          onChange={(e) => setUserRole(e.target.value as UserRole)}
          className="bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2 text-sm"
        >
          {Object.values(UserRole).map(role => <option key={role} value={role}>{role}</option>)}
        </select>
      </div>
    </div>
  </header>
);

function App() {
  const [userRole, setUserRole] = useState<UserRole>(UserRole.Customer);
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  
  // Simulate a logged-in user
  const MOCK_CUSTOMER_NAME = "John Doe";

  const addComplaint = (newComplaintData: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'remarks' | 'status'>) => {
    const newComplaint: Complaint = {
      ...newComplaintData,
      id: `comp-${Date.now()}`,
      status: ComplaintStatus.Pending,
      createdAt: new Date(),
      updatedAt: new Date(),
      remarks: [],
    };
    setComplaints(prev => [newComplaint, ...prev]);
  };

  const updateComplaintStatus = (id: string, status: ComplaintStatus, remark: string) => {
    setComplaints(prev => prev.map(c => 
      c.id === id 
        ? { 
            ...c, 
            status, 
            updatedAt: new Date(),
            remarks: remark ? [...c.remarks, remark] : c.remarks 
          } 
        : c
    ));
  };
  
  const addDepartment = (name: string) => {
    if (departments.some(d => d.name.toLowerCase() === name.toLowerCase())) {
        alert("Department with this name already exists.");
        return;
    }
    const newDepartment: Department = {
        id: `dept-${Date.now()}`,
        name,
    };
    setDepartments(prev => [...prev, newDepartment]);
  };

  const removeDepartment = (id: string) => {
      if (complaints.some(c => c.assignedDepartmentId === id)) {
        alert("Cannot remove department with assigned complaints.");
        return;
      }
      setDepartments(prev => prev.filter(d => d.id !== id));
  };

  const renderPortal = () => {
    switch (userRole) {
      case UserRole.Customer:
        return <CustomerPortal complaints={complaints} departments={departments} addComplaint={addComplaint} customerName={MOCK_CUSTOMER_NAME} />;
      case UserRole.Department:
        return <DepartmentPortal complaints={complaints} departments={departments} updateComplaintStatus={updateComplaintStatus} />;
      case UserRole.Admin:
        return <AdminPortal complaints={complaints} departments={departments} addDepartment={addDepartment} removeDepartment={removeDepartment} />;
      default:
        return <div>Select a user role to begin.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Header userRole={userRole} setUserRole={setUserRole} />
      <main className="container mx-auto px-4 pb-8">
        {renderPortal()}
      </main>
    </div>
  );
}

export default App;
