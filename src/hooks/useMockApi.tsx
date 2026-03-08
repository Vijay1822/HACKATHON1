// Mock API implementation for static deployment
// Uses localStorage to persist data

import type { DashboardStats } from '@/types';

const MOCK_DELAY = 300;

// Initialize mock data
const initializeMockData = () => {
  if (!localStorage.getItem('creditflow_users')) {
    const defaultUsers = [
      {
        id: 'admin-001',
        email: 'admin@creditflow.com',
        password: 'admin123',
        name: 'System Administrator',
        role: 'admin' as const,
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'officer-001',
        email: 'officer@creditflow.com',
        password: 'officer123',
        name: 'John Smith',
        role: 'credit_officer' as const,
        phone: '+1-555-0123',
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'corp-001',
        email: 'corporate@techcorp.com',
        password: 'corporate123',
        name: 'Sarah Johnson',
        role: 'corporate' as const,
        companyName: 'TechCorp Industries',
        phone: '+1-555-0456',
        isActive: true,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('creditflow_users', JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem('creditflow_applications')) {
    localStorage.setItem('creditflow_applications', JSON.stringify([]));
  }

  if (!localStorage.getItem('creditflow_notifications')) {
    localStorage.setItem('creditflow_notifications', JSON.stringify([]));
  }

  if (!localStorage.getItem('creditflow_news')) {
    const defaultNews = [
      {
        id: 'news-001',
        title: 'New RBI Guidelines on Corporate Lending',
        content: 'The Reserve Bank of India has issued new guidelines for corporate lending, focusing on enhanced due diligence and risk assessment.',
        category: 'Regulation',
        source: 'RBI Official',
        publishedAt: new Date().toISOString(),
        isActive: true
      },
      {
        id: 'news-002',
        title: 'Tech Sector Shows Strong Growth in Q4',
        content: 'Technology companies have reported 15% YoY growth in Q4, indicating robust sector performance.',
        category: 'Market News',
        source: 'Financial Times',
        publishedAt: new Date(Date.now() - 86400000).toISOString(),
        isActive: true
      },
      {
        id: 'news-003',
        title: 'Manufacturing Sector Risk Alert',
        content: 'Increased raw material costs pose potential risks for manufacturing sector borrowers.',
        category: 'Risk Alert',
        source: 'Industry Analysis',
        publishedAt: new Date(Date.now() - 172800000).toISOString(),
        isActive: true
      }
    ];
    localStorage.setItem('creditflow_news', JSON.stringify(defaultNews));
  }

  if (!localStorage.getItem('creditflow_creditNotes')) {
    localStorage.setItem('creditflow_creditNotes', JSON.stringify([]));
  }

  if (!localStorage.getItem('creditflow_documents')) {
    localStorage.setItem('creditflow_documents', JSON.stringify([]));
  }
};

// Helper to get data from localStorage
const getData = (key: string) => {
  const data = localStorage.getItem(`creditflow_${key}`);
  return data ? JSON.parse(data) : [];
};

// Helper to set data in localStorage
const setData = (key: string, data: any) => {
  localStorage.setItem(`creditflow_${key}`, JSON.stringify(data));
};

// Generate UUID
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

// Mock API functions
export const mockApi = {
  // Auth
  login: async (email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    initializeMockData();
    
    const users = getData('users');
    const user = users.find((u: any) => u.email === email && u.password === password && u.isActive);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    const token = btoa(JSON.stringify({ id: user.id, email: user.email, role: user.role, name: user.name }));
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone
      }
    };
  },

  register: async (data: any) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    initializeMockData();
    
    const users = getData('users');
    if (users.find((u: any) => u.email === data.email)) {
      throw new Error('Email already registered');
    }
    
    const newUser = {
      id: generateId(),
      ...data,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    setData('users', users);
    
    const token = btoa(JSON.stringify({ id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name }));
    return {
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        companyName: newUser.companyName
      }
    };
  },

  getMe: async (token: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const payload = JSON.parse(atob(token));
    const users = getData('users');
    const user = users.find((u: any) => u.id === payload.id);
    if (!user) throw new Error('User not found');
    
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyName: user.companyName,
      phone: user.phone
    };
  },

  // Users
  getUsers: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const users = getData('users');
    return users.map((u: any) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      companyName: u.companyName,
      phone: u.phone,
      isActive: u.isActive,
      createdAt: u.createdAt,
      lastLogin: u.lastLogin
    }));
  },

  updateUser: async (id: string, updates: any) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const users = getData('users');
    const index = users.findIndex((u: any) => u.id === id);
    if (index === -1) throw new Error('User not found');
    
    users[index] = { ...users[index], ...updates };
    setData('users', users);
    return { message: 'User updated' };
  },

  deleteUser: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const users = getData('users');
    const index = users.findIndex((u: any) => u.id === id);
    if (index === -1) throw new Error('User not found');
    
    users[index].isActive = false;
    setData('users', users);
    return { message: 'User deactivated' };
  },

  // Applications
  getApplications: async (userId?: string, role?: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const applications = getData('applications');
    
    if (role === 'corporate') {
      return applications.filter((a: any) => a.userId === userId);
    }
    return applications;
  },

  getApplication: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const applications = getData('applications');
    const documents = getData('documents');
    const creditNotes = getData('creditNotes');
    
    const app = applications.find((a: any) => a.id === id);
    if (!app) throw new Error('Application not found');
    
    return {
      ...app,
      documents: documents.filter((d: any) => d.applicationId === id),
      creditNotes: creditNotes.filter((n: any) => n.applicationId === id)
    };
  },

  createApplication: async (data: any, userId: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const applications = getData('applications');
    
    const newApp = {
      id: generateId(),
      userId,
      ...data,
      status: 'submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    applications.push(newApp);
    setData('applications', applications);
    
    // Create notifications for officers
    const users = getData('users');
    const officers = users.filter((u: any) => u.role === 'credit_officer');
    const notifications = getData('notifications');
    
    officers.forEach((officer: any) => {
      notifications.push({
        id: generateId(),
        userId: officer.id,
        title: 'New Loan Application',
        message: `New application submitted for $${data.loanAmount}`,
        type: 'info',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    });
    setData('notifications', notifications);
    
    return newApp;
  },

  updateApplication: async (id: string, updates: any, reviewerId?: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const applications = getData('applications');
    const index = applications.findIndex((a: any) => a.id === id);
    if (index === -1) throw new Error('Application not found');
    
    const oldStatus = applications[index].status;
    applications[index] = {
      ...applications[index],
      ...updates,
      updatedAt: new Date().toISOString(),
      reviewedBy: reviewerId,
      reviewedAt: new Date().toISOString()
    };
    setData('applications', applications);
    
    // Notify user of status change
    if (updates.status && updates.status !== oldStatus) {
      const notifications = getData('notifications');
      notifications.push({
        id: generateId(),
        userId: applications[index].userId,
        title: 'Application Status Updated',
        message: `Your loan application has been ${updates.status}`,
        type: updates.status === 'approved' ? 'success' : updates.status === 'rejected' ? 'error' : 'info',
        isRead: false,
        createdAt: new Date().toISOString()
      });
      setData('notifications', notifications);
    }
    
    return applications[index];
  },

  // Documents
  getDocuments: async (applicationId: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const documents = getData('documents');
    return documents.filter((d: any) => d.applicationId === applicationId);
  },

  uploadDocument: async (applicationId: string, file: File, documentType: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const documents = getData('documents');
    
    // Store file as base64
    const base64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
    
    const newDoc = {
      id: generateId(),
      applicationId,
      fileName: file.name,
      filePath: base64,
      fileType: file.type,
      fileSize: file.size,
      documentType,
      uploadedAt: new Date().toISOString()
    };
    
    documents.push(newDoc);
    setData('documents', documents);
    return newDoc;
  },

  // Credit Notes
  addCreditNote: async (applicationId: string, note: string, riskImpact: number, officerId: string, officerName: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const creditNotes = getData('creditNotes');
    
    const newNote = {
      id: generateId(),
      applicationId,
      officerId,
      officerName,
      note,
      riskImpact,
      createdAt: new Date().toISOString()
    };
    
    creditNotes.push(newNote);
    setData('creditNotes', creditNotes);
    return newNote;
  },

  // Notifications
  getNotifications: async (userId: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const notifications = getData('notifications');
    return notifications
      .filter((n: any) => n.userId === userId)
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  markNotificationRead: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const notifications = getData('notifications');
    const index = notifications.findIndex((n: any) => n.id === id);
    if (index !== -1) {
      notifications[index].isRead = true;
      setData('notifications', notifications);
    }
    return { message: 'Marked as read' };
  },

  // News
  getNews: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const news = getData('news');
    return news
      .filter((n: any) => n.isActive)
      .sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  },

  createNews: async (data: any) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const news = getData('news');
    
    const newItem = {
      id: generateId(),
      ...data,
      publishedAt: new Date().toISOString(),
      isActive: true
    };
    
    news.push(newItem);
    setData('news', news);
    return newItem;
  },

  // Dashboard Stats
  getDashboardStats: async (userId: string, role: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const applications = getData('applications');
    const users = getData('users');
    const stats: DashboardStats = {};

    if (role === 'admin') {
      stats.totalUsers = users.filter((u: any) => u.isActive).length;
      stats.totalApplications = applications.length;
      stats.pendingApplications = applications.filter((a: any) => a.status === 'under_review').length;
      stats.approvedApplications = applications.filter((a: any) => a.status === 'approved').length;
      stats.rejectedApplications = applications.filter((a: any) => a.status === 'rejected').length;
      stats.totalLoanAmount = applications
        .filter((a: any) => a.status === 'approved')
        .reduce((sum: number, a: any) => sum + a.loanAmount, 0);
    } else if (role === 'credit_officer') {
      stats.assignedApplications = applications.filter((a: any) => a.status === 'under_review').length;
      stats.reviewedToday = applications.filter((a: any) => 
        a.reviewedBy === userId && 
        a.reviewedAt && 
        new Date(a.reviewedAt).toDateString() === new Date().toDateString()
      ).length;
      stats.pendingReview = applications.filter((a: any) => a.status === 'submitted').length;
    } else {
      stats.myApplications = applications.filter((a: any) => a.userId === userId).length;
      stats.pendingApplications = applications.filter((a: any) => 
        a.userId === userId && 
        ['submitted', 'under_review'].includes(a.status)
      ).length;
      stats.approvedApplications = applications.filter((a: any) => 
        a.userId === userId && 
        a.status === 'approved'
      ).length;
      stats.totalApprovedAmount = applications
        .filter((a: any) => a.userId === userId && a.status === 'approved')
        .reduce((sum: number, a: any) => sum + a.loanAmount, 0);
    }

    return stats;
  },

  // Analytics
  getAnalytics: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const applications = getData('applications');
    
    const monthlyData = applications.reduce((acc: any, app: any) => {
      const month = new Date(app.createdAt).toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!acc[month]) {
        acc[month] = { month, submitted: 0, approved: 0, rejected: 0 };
      }
      acc[month].submitted++;
      if (app.status === 'approved') acc[month].approved++;
      if (app.status === 'rejected') acc[month].rejected++;
      return acc;
    }, {});

    const statusDistribution = {
      draft: applications.filter((a: any) => a.status === 'draft').length,
      submitted: applications.filter((a: any) => a.status === 'submitted').length,
      under_review: applications.filter((a: any) => a.status === 'under_review').length,
      approved: applications.filter((a: any) => a.status === 'approved').length,
      rejected: applications.filter((a: any) => a.status === 'rejected').length
    };

    return {
      monthlyData: Object.values(monthlyData),
      statusDistribution,
      totalAmount: applications.reduce((sum: number, a: any) => sum + a.loanAmount, 0),
      averageLoanAmount: applications.length > 0 
        ? applications.reduce((sum: number, a: any) => sum + a.loanAmount, 0) / applications.length 
        : 0
    };
  },

  // Report
  generateReport: async (applicationId: string, userName: string) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const applications = getData('applications');
    const documents = getData('documents');
    const creditNotes = getData('creditNotes');
    const users = getData('users');
    
    const application = applications.find((a: any) => a.id === applicationId);
    if (!application) throw new Error('Application not found');
    
    const user = users.find((u: any) => u.id === application.userId);
    const appDocuments = documents.filter((d: any) => d.applicationId === applicationId);
    const appNotes = creditNotes.filter((n: any) => n.applicationId === applicationId);

    return {
      reportId: generateId(),
      generatedAt: new Date().toISOString(),
      generatedBy: userName,
      application: {
        ...application,
        applicantName: user?.name,
        applicantEmail: user?.email,
        applicantCompany: user?.companyName
      },
      documents: appDocuments,
      creditNotes: appNotes,
      summary: {
        totalDocuments: appDocuments.length,
        creditNotesCount: appNotes.length,
        averageRiskImpact: appNotes.length > 0
          ? appNotes.reduce((sum: number, n: any) => sum + n.riskImpact, 0) / appNotes.length
          : 0
      }
    };
  }
};

// Initialize on load
initializeMockData();
