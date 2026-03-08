import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'creditflow-secret-key-2024';

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Types
export type UserRole = 'admin' | 'credit_officer' | 'corporate';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  companyName?: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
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
  isActive: boolean;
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

// In-memory database
const db = {
  users: [] as User[],
  applications: [] as LoanApplication[],
  documents: [] as Document[],
  notifications: [] as Notification[],
  news: [] as NewsItem[],
  creditNotes: [] as CreditNote[],
  messages: [] as any[]
};

// Initialize with sample data
function initializeData() {
  // Create admin user
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.users.push({
    id: uuidv4(),
    email: 'admin@creditflow.com',
    password: adminPassword,
    name: 'System Administrator',
    role: 'admin',
    isActive: true,
    createdAt: new Date().toISOString()
  });

  // Create credit officer
  const officerPassword = bcrypt.hashSync('officer123', 10);
  db.users.push({
    id: uuidv4(),
    email: 'officer@creditflow.com',
    password: officerPassword,
    name: 'John Smith',
    role: 'credit_officer',
    phone: '+1-555-0123',
    isActive: true,
    createdAt: new Date().toISOString()
  });

  // Create corporate user
  const corpPassword = bcrypt.hashSync('corporate123', 10);
  db.users.push({
    id: uuidv4(),
    email: 'corporate@techcorp.com',
    password: corpPassword,
    name: 'Sarah Johnson',
    role: 'corporate',
    companyName: 'TechCorp Industries',
    phone: '+1-555-0456',
    isActive: true,
    createdAt: new Date().toISOString()
  });

  // Sample news
  db.news.push(
    {
      id: uuidv4(),
      title: 'New RBI Guidelines on Corporate Lending',
      content: 'The Reserve Bank of India has issued new guidelines for corporate lending, focusing on enhanced due diligence and risk assessment.',
      category: 'Regulation',
      source: 'RBI Official',
      publishedAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: uuidv4(),
      title: 'Tech Sector Shows Strong Growth in Q4',
      content: 'Technology companies have reported 15% YoY growth in Q4, indicating robust sector performance.',
      category: 'Market News',
      source: 'Financial Times',
      publishedAt: new Date(Date.now() - 86400000).toISOString(),
      isActive: true
    },
    {
      id: uuidv4(),
      title: 'Manufacturing Sector Risk Alert',
      content: 'Increased raw material costs pose potential risks for manufacturing sector borrowers.',
      category: 'Risk Alert',
      source: 'Industry Analysis',
      publishedAt: new Date(Date.now() - 172800000).toISOString(),
      isActive: true
    }
  );

  console.log('Database initialized with sample data');
}

// Authentication middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Role-based access control
const requireRole = (roles: UserRole[]) => {
  return (req: any, res: any, next: any) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Routes

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, companyName, phone } = req.body;

    // Check if user exists
    const existingUser = db.users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Create user
    const newUser: User = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name,
      role: role || 'corporate',
      companyName,
      phone,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);

    // Generate token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        companyName: newUser.companyName
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = db.users.find(u => u.email === email && u.isActive);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = bcrypt.compareSync(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    companyName: user.companyName,
    phone: user.phone
  });
});

// User Management Routes (Admin only)
app.get('/api/users', authenticateToken, requireRole(['admin']), (req, res) => {
  const users = db.users.map(u => ({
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
  res.json(users);
});

app.patch('/api/users/:id', authenticateToken, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const userIndex = db.users.findIndex(u => u.id === id);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.users[userIndex] = { ...db.users[userIndex], ...updates };
  res.json({ message: 'User updated successfully' });
});

app.delete('/api/users/:id', authenticateToken, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  const userIndex = db.users.findIndex(u => u.id === id);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.users[userIndex].isActive = false;
  res.json({ message: 'User deactivated successfully' });
});

// Loan Application Routes
app.get('/api/applications', authenticateToken, (req: any, res) => {
  let applications = db.applications;

  // Filter based on role
  if (req.user.role === 'corporate') {
    applications = applications.filter(a => a.userId === req.user.id);
  }
  // Credit officers and admins see all applications

  res.json(applications);
});

app.get('/api/applications/:id', authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const application = db.applications.find(a => a.id === id);

  if (!application) {
    return res.status(404).json({ error: 'Application not found' });
  }

  // Check permissions
  if (req.user.role === 'corporate' && application.userId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  // Get related documents
  const documents = db.documents.filter(d => d.applicationId === id);
  
  // Get credit notes (for credit officers and admins)
  const creditNotes = db.creditNotes.filter(n => n.applicationId === id);

  res.json({ ...application, documents, creditNotes });
});

app.post('/api/applications', authenticateToken, requireRole(['corporate']), (req: any, res) => {
  const {
    companyName,
    loanAmount,
    loanPurpose,
    loanTerm,
    gstNumber,
    annualRevenue
  } = req.body;

  const newApplication: LoanApplication = {
    id: uuidv4(),
    userId: req.user.id,
    companyName,
    loanAmount: parseFloat(loanAmount),
    loanPurpose,
    loanTerm: parseInt(loanTerm),
    gstNumber,
    annualRevenue: annualRevenue ? parseFloat(annualRevenue) : undefined,
    status: 'submitted',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.applications.push(newApplication);

  // Create notification for credit officers
  const officers = db.users.filter(u => u.role === 'credit_officer');
  officers.forEach(officer => {
    db.notifications.push({
      id: uuidv4(),
      userId: officer.id,
      title: 'New Loan Application',
      message: `New application submitted by ${req.user.name} for $${loanAmount}`,
      type: 'info',
      isRead: false,
      createdAt: new Date().toISOString()
    });
  });

  res.status(201).json(newApplication);
});

app.patch('/api/applications/:id', authenticateToken, requireRole(['admin', 'credit_officer']), (req: any, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const appIndex = db.applications.findIndex(a => a.id === id);
  if (appIndex === -1) {
    return res.status(404).json({ error: 'Application not found' });
  }

  const oldStatus = db.applications[appIndex].status;
  
  db.applications[appIndex] = {
    ...db.applications[appIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
    reviewedBy: req.user.id,
    reviewedAt: new Date().toISOString()
  };

  // Notify user of status change
  if (updates.status && updates.status !== oldStatus) {
    db.notifications.push({
      id: uuidv4(),
      userId: db.applications[appIndex].userId,
      title: 'Application Status Updated',
      message: `Your loan application has been ${updates.status}`,
      type: updates.status === 'approved' ? 'success' : updates.status === 'rejected' ? 'error' : 'info',
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  res.json(db.applications[appIndex]);
});

// Document Upload Routes
app.post('/api/applications/:id/documents', 
  authenticateToken, 
  upload.single('file'), 
  (req: any, res) => {
    try {
      const { id } = req.params;
      const { documentType } = req.body;
      
      const application = db.applications.find(a => a.id === id);
      if (!application) {
        return res.status(404).json({ error: 'Application not found' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const newDocument: Document = {
        id: uuidv4(),
        applicationId: id,
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        documentType: documentType || 'other',
        uploadedAt: new Date().toISOString()
      };

      db.documents.push(newDocument);
      res.status(201).json(newDocument);
    } catch (error) {
      res.status(500).json({ error: 'File upload failed' });
    }
  }
);

app.get('/api/applications/:id/documents', authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const documents = db.documents.filter(d => d.applicationId === id);
  res.json(documents);
});

// Credit Notes Routes (Credit Officers)
app.post('/api/applications/:id/notes', authenticateToken, requireRole(['credit_officer', 'admin']), (req: any, res) => {
  const { id } = req.params;
  const { note, riskImpact } = req.body;

  const application = db.applications.find(a => a.id === id);
  if (!application) {
    return res.status(404).json({ error: 'Application not found' });
  }

  const newNote: CreditNote = {
    id: uuidv4(),
    applicationId: id,
    officerId: req.user.id,
    officerName: req.user.name,
    note,
    riskImpact: parseFloat(riskImpact) || 0,
    createdAt: new Date().toISOString()
  };

  db.creditNotes.push(newNote);
  res.status(201).json(newNote);
});

// Notifications Routes
app.get('/api/notifications', authenticateToken, (req: any, res) => {
  const notifications = db.notifications
    .filter(n => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(notifications);
});

app.patch('/api/notifications/:id/read', authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const notification = db.notifications.find(n => n.id === id);
  
  if (!notification) {
    return res.status(404).json({ error: 'Notification not found' });
  }

  if (notification.userId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  notification.isRead = true;
  res.json({ message: 'Notification marked as read' });
});

// News Routes
app.get('/api/news', authenticateToken, (req, res) => {
  const activeNews = db.news
    .filter(n => n.isActive)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  res.json(activeNews);
});

app.post('/api/news', authenticateToken, requireRole(['admin']), (req, res) => {
  const { title, content, category, source } = req.body;
  
  const newNews: NewsItem = {
    id: uuidv4(),
    title,
    content,
    category,
    source,
    publishedAt: new Date().toISOString(),
    isActive: true
  };

  db.news.push(newNews);
  res.status(201).json(newNews);
});

// Dashboard Stats Routes
app.get('/api/dashboard/stats', authenticateToken, (req: any, res) => {
  const stats: any = {};

  if (req.user.role === 'admin') {
    stats.totalUsers = db.users.filter(u => u.isActive).length;
    stats.totalApplications = db.applications.length;
    stats.pendingApplications = db.applications.filter(a => a.status === 'under_review').length;
    stats.approvedApplications = db.applications.filter(a => a.status === 'approved').length;
    stats.rejectedApplications = db.applications.filter(a => a.status === 'rejected').length;
    stats.totalLoanAmount = db.applications
      .filter(a => a.status === 'approved')
      .reduce((sum, a) => sum + a.loanAmount, 0);
  } else if (req.user.role === 'credit_officer') {
    stats.assignedApplications = db.applications.filter(a => a.status === 'under_review').length;
    stats.reviewedToday = db.applications.filter(a => 
      a.reviewedBy === req.user.id && 
      a.reviewedAt && 
      new Date(a.reviewedAt).toDateString() === new Date().toDateString()
    ).length;
    stats.pendingReview = db.applications.filter(a => a.status === 'submitted').length;
  } else {
    // Corporate user
    stats.myApplications = db.applications.filter(a => a.userId === req.user.id).length;
    stats.pendingApplications = db.applications.filter(a => 
      a.userId === req.user.id && 
      ['submitted', 'under_review'].includes(a.status)
    ).length;
    stats.approvedApplications = db.applications.filter(a => 
      a.userId === req.user.id && 
      a.status === 'approved'
    ).length;
    stats.totalApprovedAmount = db.applications
      .filter(a => a.userId === req.user.id && a.status === 'approved')
      .reduce((sum, a) => sum + a.loanAmount, 0);
  }

  res.json(stats);
});

// Analytics Routes
app.get('/api/analytics/applications', authenticateToken, requireRole(['admin', 'credit_officer']), (req, res) => {
  const monthlyData = db.applications.reduce((acc: any, app) => {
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
    draft: db.applications.filter(a => a.status === 'draft').length,
    submitted: db.applications.filter(a => a.status === 'submitted').length,
    under_review: db.applications.filter(a => a.status === 'under_review').length,
    approved: db.applications.filter(a => a.status === 'approved').length,
    rejected: db.applications.filter(a => a.status === 'rejected').length
  };

  res.json({
    monthlyData: Object.values(monthlyData),
    statusDistribution,
    totalAmount: db.applications.reduce((sum, a) => sum + a.loanAmount, 0),
    averageLoanAmount: db.applications.length > 0 
      ? db.applications.reduce((sum, a) => sum + a.loanAmount, 0) / db.applications.length 
      : 0
  });
});

// Report Generation Route
app.get('/api/applications/:id/report', authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const application = db.applications.find(a => a.id === id);

  if (!application) {
    return res.status(404).json({ error: 'Application not found' });
  }

  // Check permissions
  if (req.user.role === 'corporate' && application.userId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const documents = db.documents.filter(d => d.applicationId === id);
  const creditNotes = db.creditNotes.filter(n => n.applicationId === id);
  const user = db.users.find(u => u.id === application.userId);

  const report = {
    reportId: uuidv4(),
    generatedAt: new Date().toISOString(),
    generatedBy: req.user.name,
    application: {
      ...application,
      applicantName: user?.name,
      applicantEmail: user?.email,
      applicantCompany: user?.companyName
    },
    documents,
    creditNotes,
    summary: {
      totalDocuments: documents.length,
      creditNotesCount: creditNotes.length,
      averageRiskImpact: creditNotes.length > 0
        ? creditNotes.reduce((sum, n) => sum + n.riskImpact, 0) / creditNotes.length
        : 0
    }
  };

  res.json(report);
});

// Serve static files from dist folder
app.use(express.static('dist'));

// Catch-all route to serve index.html for frontend routes
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
    res.sendFile(path.resolve('dist/index.html'));
  }
});

// Initialize and start server
initializeData();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
