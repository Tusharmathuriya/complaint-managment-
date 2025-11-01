
export enum UserRole {
  Customer = 'Customer',
  Department = 'Department',
  Admin = 'Admin',
}

export enum ComplaintCategory {
  Electrical = 'Electrical',
  Civil = 'Civil',
  Miscellaneous = 'Miscellaneous',
}

export enum ComplaintStatus {
  Pending = 'Pending',
  InProgress = 'In Progress',
  Resolved = 'Resolved',
  Rejected = 'Rejected',
}

export interface Department {
  id: string;
  name: string;
}

export interface Complaint {
  id: string;
  customerName: string;
  complaintText: string;
  category: ComplaintCategory;
  assignedDepartmentId: string | null;
  status: ComplaintStatus;
  createdAt: Date;
  updatedAt: Date;
  remarks: string[];
}
