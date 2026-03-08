export type UserRole = 'admin' | 'credit_officer' | 'corporate';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyName?: string;
  phone?: string;
  isActive?: boolean;
  lastLogin?: string;
}

export interface LoanApplication {
  id: string;
  userId: string;
  companyName: string;
  loanAmount: number;
  loanPurpose: string;
  loanTerm: number;
  interestRate?: number;
  gstNumber?: string;
  annualRevenue?: number;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
  creditScore?: number;
  riskLevel?: 'low' | 'medium' | 'high';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  documents?: Document[];
  creditNotes?: CreditNote[];
}

export interface Document {
  id: string;
  applicationId: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  documentType: 'gst_filing' | 'bank_statement' | 'annual_report' | 'other';
  uploadedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  category: string;
  source: string;
  publishedAt: string;
}

export interface CreditNote {
  id: string;
  applicationId: string;
  officerId: string;
  officerName: string;
  note: string;
  riskImpact: number;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers?: number;
  totalApplications?: number;
  pendingApplications?: number;
  approvedApplications?: number;
  rejectedApplications?: number;
  totalLoanAmount?: number;
  assignedApplications?: number;
  reviewedToday?: number;
  pendingReview?: number;
  myApplications?: number;
  totalApprovedAmount?: number;
}

export interface AnalyticsData {
  monthlyData: Array<{
    month: string;
    submitted: number;
    approved: number;
    rejected: number;
  }>;
  statusDistribution: {
    draft: number;
    submitted: number;
    under_review: number;
    approved: number;
    rejected: number;
  };
  totalAmount: number;
  averageLoanAmount: number;
}
