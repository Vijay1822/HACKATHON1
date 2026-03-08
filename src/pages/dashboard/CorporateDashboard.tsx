import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useApi } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  DollarSign,
  Plus,
  Eye,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import type { DashboardStats, LoanApplication, NewsItem } from '@/types';
import { toast } from 'sonner';

export default function CorporateDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { fetchWithAuth } = useApi();
  const [stats, setStats] = useState<DashboardStats>({});
  const [myApplications, setMyApplications] = useState<LoanApplication[]>([]);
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
      setMyApplications(applications.slice(0, 5));
      setNews(newsData.filter((n: NewsItem) => n.category === 'Market News').slice(0, 3));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    {
      title: 'My Applications',
      value: stats.myApplications || 0,
      icon: FileText,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10'
    },
    {
      title: 'Pending',
      value: stats.pendingApplications || 0,
      icon: Clock,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10'
    },
    {
      title: 'Approved',
      value: stats.approvedApplications || 0,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10'
    },
    {
      title: 'Total Approved',
      value: `$${(stats.totalApprovedAmount || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10'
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

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'approved':
        return 100;
      case 'rejected':
        return 100;
      case 'under_review':
        return 66;
      case 'submitted':
        return 33;
      default:
        return 0;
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome, {user?.companyName || user?.name}
          </h1>
          <p className="text-muted-foreground">Manage your loan applications</p>
        </div>
        <Button onClick={() => navigate('/applications/new')}>
          <Plus className="w-4 h-4 mr-2" />
          New Application
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-2">{stat.value}</p>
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
        {/* My Applications */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                My Applications
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate('/applications')}>
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myApplications.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No applications yet</p>
                    <Button 
                      variant="outline" 
                      className="mt-4"
                      onClick={() => navigate('/applications/new')}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your First Application
                    </Button>
                  </div>
                ) : (
                  myApplications.map((app) => (
                    <div key={app.id} className="p-4 bg-muted rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium">{app.loanPurpose}</p>
                          <p className="text-sm text-muted-foreground">
                            Applied on {new Date(app.createdAt).toLocaleDateString()}
                          </p>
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
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Application Progress</span>
                          <span className="font-medium">{getProgressValue(app.status)}%</span>
                        </div>
                        <Progress value={getProgressValue(app.status)} className="h-2" />
                      </div>
                      <div className="flex items-center gap-6 mt-3 text-sm">
                        <div>
                          <span className="text-muted-foreground">Amount: </span>
                          <span className="font-medium">${app.loanAmount.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Term: </span>
                          <span className="font-medium">{app.loanTerm} months</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & News */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => navigate('/applications/new')}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Loan Application
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => navigate('/applications')}
              >
                <FileText className="w-4 h-4 mr-2" />
                View All Applications
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => navigate('/news')}
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Market News
              </Button>
            </CardContent>
          </Card>

          {/* Market News */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Market Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {news.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No updates available</p>
                ) : (
                  news.map((item) => (
                    <div key={item.id} className="p-3 bg-muted rounded-lg">
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {item.content}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
