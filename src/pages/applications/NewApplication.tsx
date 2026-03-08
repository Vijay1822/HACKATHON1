import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Building2, 
  DollarSign, 
  FileText,
  Loader2,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';

const steps = [
  { id: 1, title: 'Company Information', icon: Building2 },
  { id: 2, title: 'Loan Details', icon: DollarSign },
  { id: 3, title: 'Documents', icon: FileText },
  { id: 4, title: 'Review', icon: CheckCircle }
];

export default function NewApplication() {
  const navigate = useNavigate();
  const { fetchWithAuth } = useApi();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    companyName: '',
    gstNumber: '',
    annualRevenue: '',
    loanAmount: '',
    loanPurpose: '',
    loanTerm: '12',
    notes: ''
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedFiles(Array.from(e.target.files));
    }
  };

  const validateStep = () => {
    setError('');
    
    switch (currentStep) {
      case 1:
        if (!formData.companyName.trim()) {
          setError('Company name is required');
          return false;
        }
        break;
      case 2:
        if (!formData.loanAmount || parseFloat(formData.loanAmount) <= 0) {
          setError('Valid loan amount is required');
          return false;
        }
        if (!formData.loanPurpose.trim()) {
          setError('Loan purpose is required');
          return false;
        }
        break;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setError('');
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      const application = await fetchWithAuth('/applications', {
        method: 'POST',
        body: JSON.stringify({
          companyName: formData.companyName,
          gstNumber: formData.gstNumber,
          annualRevenue: formData.annualRevenue ? parseFloat(formData.annualRevenue) : undefined,
          loanAmount: parseFloat(formData.loanAmount),
          loanPurpose: formData.loanPurpose,
          loanTerm: parseInt(formData.loanTerm),
          notes: formData.notes
        })
      });

      // Upload files if any
      if (uploadedFiles.length > 0) {
        for (const file of uploadedFiles) {
          const formDataFile = new FormData();
          formDataFile.append('file', file);
          formDataFile.append('documentType', 'other');
          
          await fetch(`http://localhost:3001/api/applications/${application.id}/documents`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formDataFile
          });
        }
      }

      toast.success('Application submitted successfully!');
      navigate('/applications');
    } catch (err: any) {
      setError(err.message || 'Failed to submit application');
      toast.error(err.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                name="companyName"
                placeholder="Enter your company name"
                value={formData.companyName}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gstNumber">GST Number</Label>
              <Input
                id="gstNumber"
                name="gstNumber"
                placeholder="e.g., 27AAPFU0939F1ZV"
                value={formData.gstNumber}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="annualRevenue">Annual Revenue (USD)</Label>
              <Input
                id="annualRevenue"
                name="annualRevenue"
                type="number"
                placeholder="e.g., 1000000"
                value={formData.annualRevenue}
                onChange={handleInputChange}
              />
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="loanAmount">Loan Amount (USD) *</Label>
              <Input
                id="loanAmount"
                name="loanAmount"
                type="number"
                placeholder="e.g., 500000"
                value={formData.loanAmount}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="loanPurpose">Loan Purpose *</Label>
              <Input
                id="loanPurpose"
                name="loanPurpose"
                placeholder="e.g., Working Capital, Equipment Purchase"
                value={formData.loanPurpose}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="loanTerm">Loan Term (Months)</Label>
              <select
                id="loanTerm"
                name="loanTerm"
                value={formData.loanTerm}
                onChange={handleInputChange}
                className="w-full h-10 px-3 rounded-md border border-input bg-background"
              >
                <option value="6">6 months</option>
                <option value="12">12 months</option>
                <option value="24">24 months</option>
                <option value="36">36 months</option>
                <option value="48">48 months</option>
                <option value="60">60 months</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Any additional information..."
                value={formData.notes}
                onChange={handleInputChange}
                rows={4}
              />
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Upload Documents</p>
              <p className="text-sm text-muted-foreground mb-4">
                Upload GST filings, bank statements, annual reports (PDF, JPG, PNG)
              </p>
              <Input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="max-w-sm mx-auto"
              />
            </div>
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="font-medium">Selected Files:</p>
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                    <FileText className="w-4 h-4" />
                    <span className="text-sm">{file.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      
      case 4:
        return (
          <div className="space-y-6">
            <div className="bg-muted p-6 rounded-lg">
              <h3 className="font-semibold mb-4">Application Summary</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Company</p>
                  <p className="font-medium">{formData.companyName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">GST Number</p>
                  <p className="font-medium">{formData.gstNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Annual Revenue</p>
                  <p className="font-medium">
                    {formData.annualRevenue ? `$${parseFloat(formData.annualRevenue).toLocaleString()}` : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Loan Amount</p>
                  <p className="font-medium">${parseFloat(formData.loanAmount).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Loan Purpose</p>
                  <p className="font-medium">{formData.loanPurpose}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Loan Term</p>
                  <p className="font-medium">{formData.loanTerm} months</p>
                </div>
              </div>
              {formData.notes && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">Additional Notes</p>
                  <p className="text-sm mt-1">{formData.notes}</p>
                </div>
              )}
              {uploadedFiles.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">Documents</p>
                  <p className="text-sm mt-1">{uploadedFiles.length} file(s) uploaded</p>
                </div>
              )}
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/applications')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Loan Application</h1>
          <p className="text-muted-foreground">Complete the form to apply for a loan</p>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Step {currentStep} of {steps.length}</span>
          <span className="font-medium">{steps[currentStep - 1].title}</span>
        </div>
        <Progress value={(currentStep / steps.length) * 100} className="h-2" />
        <div className="flex justify-between mt-4">
          {steps.map((step, index) => (
            <div 
              key={step.id} 
              className={`flex flex-col items-center ${index + 1 <= currentStep ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${
                index + 1 <= currentStep ? 'bg-primary text-primary-foreground' : 'bg-muted'
              }`}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className="text-xs hidden sm:block">{step.title}</span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {(() => {
              const IconComponent = steps[currentStep - 1].icon;
              return IconComponent ? <IconComponent className="w-5 h-5" /> : null;
            })()}
            {steps[currentStep - 1].title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        
        {currentStep < steps.length ? (
          <Button onClick={handleNext}>
            Next
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Submit Application
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
