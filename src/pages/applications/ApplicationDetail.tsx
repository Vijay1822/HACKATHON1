import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useApi } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Download, 
  FileText, 
  CheckCircle, 
  XCircle, 
  User, 
  Calendar,
  DollarSign,
  Building2,
  TrendingUp,
  AlertTriangle,
  Loader2,
  MessageSquare,
  FileDown
} from 'lucide-react';
import { toast } from 'sonner';
import type { LoanApplication, CreditNote } from '@/types';

export default function ApplicationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { fetchWithAuth } = useApi();
  const [application, setApplication] = useState<LoanApplication | null>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showNoteDialog, setShowNoteDialog] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [riskImpact, setRiskImpact] = useState(0);
  const [interestRate, setInterestRate] = useState(8);
  const [rejectionReason, setRejectionReason] = useState('');
  const [, setReportData] = useState<any>(null);

  useEffect(() => {
    if (id) {
      fetchApplicationDetails();
    }
  }, [id]);

  const fetchApplicationDetails = async () => {
    try {
      setIsLoading(true);
      const data = await fetchWithAuth(`/applications/${id}`);
      setApplication(data);
      setDocuments(data.documents || []);
      setCreditNotes(data.creditNotes || []);
    } catch (error) {
      toast.error('Failed to load application details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await fetchWithAuth(`/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ 
          status: 'approved',
          interestRate 
        })
      });
      toast.success('Application approved successfully');
      setShowApproveDialog(false);
      fetchApplicationDetails();
    } catch (error) {
      toast.error('Failed to approve application');
    }
  };

  const handleReject = async () => {
    try {
      await fetchWithAuth(`/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ 
          status: 'rejected',
          notes: rejectionReason 
        })
      });
      toast.success('Application rejected');
      setShowRejectDialog(false);
      fetchApplicationDetails();
    } catch (error) {
      toast.error('Failed to reject application');
    }
  };

  const handleAddNote = async () => {
    try {
      await fetchWithAuth(`/applications/${id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ note: noteText, riskImpact })
      });
      toast.success('Credit note added');
      setShowNoteDialog(false);
      setNoteText('');
      setRiskImpact(0);
      fetchApplicationDetails();
    } catch (error) {
      toast.error('Failed to add note');
    }
  };

  const generateReport = async () => {
    try {
      const data = await fetchWithAuth(`/applications/${id}/report`);
      setReportData(data);
      // In a real app, this would generate and download a PDF
      toast.success('Credit Appraisal Memo generated');
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDocumentIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return <FileText className="w-5 h-5 text-red-500" />;
    if (fileType.includes('image')) return <FileText className="w-5 h-5 text-blue-500" />;
    return <FileText className="w-5 h-5 text-gray-500" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Application not found</h2>
        <Button className="mt-4" onClick={() => navigate('/applications')}>
          Back to Applications
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/applications')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Application Details</h1>
            <p className="text-muted-foreground">ID: {application.id.slice(0, 8)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${getStatusBadgeClass(application.status)}`}>
            {application.status.replace('_', ' ')}
          </span>
          {hasRole(['admin', 'credit_officer']) && application.status !== 'approved' && application.status !== 'rejected' && (
            <>
              <Button variant="outline" onClick={() => setShowApproveDialog(true)}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve
              </Button>
              <Button variant="destructive" onClick={() => setShowRejectDialog(true)}>
                <XCircle className="w-4 h-4 mr-2" />
                Reject
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Application Info */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="documents">Documents ({documents.length})</TabsTrigger>
              <TabsTrigger value="notes">Credit Notes ({creditNotes.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5" />
                    Company Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Company Name</p>
                    <p className="font-medium">{application.companyName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">GST Number</p>
                    <p className="font-medium">{application.gstNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Annual Revenue</p>
                    <p className="font-medium">
                      {application.annualRevenue ? `$${application.annualRevenue.toLocaleString()}` : 'N/A'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Loan Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Loan Amount</p>
                    <p className="font-medium text-lg">${application.loanAmount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Loan Term</p>
                    <p className="font-medium">{application.loanTerm} months</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Loan Purpose</p>
                    <p className="font-medium">{application.loanPurpose}</p>
                  </div>
                  {application.interestRate && (
                    <div>
                      <p className="text-sm text-muted-foreground">Interest Rate</p>
                      <p className="font-medium">{application.interestRate}%</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {application.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle>Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>{application.notes}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="documents">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Uploaded Documents</CardTitle>
                  {hasRole(['corporate']) && application.status === 'draft' && (
                    <Button variant="outline" size="sm">
                      <FileText className="w-4 h-4 mr-2" />
                      Upload New
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {documents.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No documents uploaded</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documents.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div className="flex items-center gap-3">
                            {getDocumentIcon(doc.fileType)}
                            <div>
                              <p className="font-medium text-sm">{doc.fileName}</p>
                              <p className="text-xs text-muted-foreground">
                                {(doc.fileSize / 1024).toFixed(1)} KB • {new Date(doc.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Credit Officer Notes
                  </CardTitle>
                  {hasRole(['credit_officer', 'admin']) && (
                    <Button variant="outline" size="sm" onClick={() => setShowNoteDialog(true)}>
                      Add Note
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {creditNotes.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No credit notes yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {creditNotes.map((note) => (
                        <div key={note.id} className="p-4 bg-muted rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              <span className="font-medium text-sm">{note.officerName}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {new Date(note.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm">{note.note}</p>
                          {note.riskImpact !== 0 && (
                            <div className="mt-2 flex items-center gap-2">
                              <TrendingUp className="w-4 h-4" />
                              <span className={`text-sm font-medium ${
                                note.riskImpact > 0 ? 'text-red-500' : 'text-green-500'
                              }`}>
                                Risk Impact: {note.riskImpact > 0 ? '+' : ''}{note.riskImpact}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Actions & Info */}
        <div className="space-y-6">
          {/* Application Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2" />
                <div>
                  <p className="font-medium text-sm">Application Submitted</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(application.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {application.reviewedAt && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                  <div>
                    <p className="font-medium text-sm">Reviewed</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(application.reviewedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
              {application.status === 'approved' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2" />
                  <div>
                    <p className="font-medium text-sm">Approved</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(application.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasRole(['admin', 'credit_officer']) && (
                <Button className="w-full justify-start" variant="outline" onClick={generateReport}>
                  <FileDown className="w-4 h-4 mr-2" />
                  Generate CAM Report
                </Button>
              )}
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => window.print()}
              >
                <FileText className="w-4 h-4 mr-2" />
                Print Application
              </Button>
            </CardContent>
          </Card>

          {/* Risk Assessment */}
          {application.creditScore && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Credit Score</p>
                  <p className="text-2xl font-bold">{application.creditScore}</p>
                </div>
                {application.riskLevel && (
                  <div>
                    <p className="text-sm text-muted-foreground">Risk Level</p>
                    <Badge className={
                      application.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
                      application.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {application.riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Application</DialogTitle>
            <DialogDescription>
              Set the interest rate and approve this loan application.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Interest Rate (%)</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[interestRate]}
                  onValueChange={(value) => setInterestRate(value[0])}
                  min={4}
                  max={20}
                  step={0.25}
                  className="flex-1"
                />
                <span className="w-16 text-right font-medium">{interestRate}%</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>Cancel</Button>
            <Button onClick={handleApprove}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting this application.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rejection Reason</Label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReject}>
              <XCircle className="w-4 h-4 mr-2" />
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Note Dialog */}
      <Dialog open={showNoteDialog} onOpenChange={setShowNoteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Credit Note</DialogTitle>
            <DialogDescription>
              Add qualitative observations that may affect risk scoring.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Note</Label>
              <Textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Enter your observations..."
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Risk Impact (-10 to +10)</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[riskImpact]}
                  onValueChange={(value) => setRiskImpact(value[0])}
                  min={-10}
                  max={10}
                  step={1}
                  className="flex-1"
                />
                <span className={`w-12 text-right font-medium ${
                  riskImpact > 0 ? 'text-red-500' : riskImpact < 0 ? 'text-green-500' : ''
                }`}>
                  {riskImpact > 0 ? '+' : ''}{riskImpact}
                </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNoteDialog(false)}>Cancel</Button>
            <Button onClick={handleAddNote}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Add Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
