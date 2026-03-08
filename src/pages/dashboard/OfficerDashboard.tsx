import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ClipboardList, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Eye,
  FileText,
  AlertTriangle
} from 'lucide-react';
import type { DashboardStats, LoanApplication, NewsItem } from '@/types';
import { toast } from 'sonner';

export default function OfficerDashboard() {
  const navigate = useNavigate();
  const { fetchWithAuth } = useApi();
  const [stats, setStats] = useState<DashboardStats>({});
  const [pendingApplications, setPendingApplications] = useState<LoanApplication[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsData, applications, newsData] = await Promise.all([
        fetchWithAuth('/dashboard/stats'),
        fetchWithAuth('/applications'),
        fetchWithAuth('/news')
      ]);
      
      setStats(statsData);
      setPendingApplications(applications.filter((a: LoanApplication) => 
        ['submitted', 'under_review'].includes(a.status)
      ).slice(0, 5));
      setNews(newsData.slice(0, 3));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Assigned to Review',
      value: stats.assignedApplications || 0,
      icon: ClipboardList,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10'
    },
    {
      title: 'Reviewed Today',
      value: stats.reviewedToday || 0,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10'
    },
    {
      title: 'Pending Review',
      value: stats.pendingReview || 0,
      icon: Clock,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10'
    }
  ];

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

  const getRiskLevelClass = (level?: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Credit Officer Dashboard</h1>
        <p className="text-muted-foreground">Review and manage loan applications</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Applications */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5" />
                Applications Pending Review
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate('/applications')}>
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingApplications.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No pending applications</p>
                ) : (
                  pendingApplications.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <p className="font-medium">{app.companyName}</p>
                          {app.riskLevel && (
                            <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${getRiskLevelClass(app.riskLevel)}`}>
                              {app.riskLevel} Risk
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <p className="text-sm text-muted-foreground">
                            ${app.loanAmount.toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {app.loanTerm} months
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {app.loanPurpose}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadgeClass(app.status)}`}>
                          {app.status.replace('_', ' ')}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => navigate(`/applications/${app.id}`)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* News & Alerts */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                News & Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {news.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No news available</p>
                ) : (
                  news.map((item) => (
                    <div key={item.id} className="p-3 bg-muted rounded-lg">
                      <div className="flex items-start gap-2">
                        {item.category === 'Risk Alert' ? (
                          <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                        ) : (
                          <FileText className="w-4 h-4 text-blue-500 mt-0.5" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{item.title}</p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {item.content}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.category} • {new Date(item.publishedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-4" 
                size="sm"
                onClick={() => navigate('/news')}
              >
                View All News
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
