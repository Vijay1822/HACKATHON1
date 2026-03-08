import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useApi } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  Newspaper, 
  TrendingUp, 
  AlertTriangle, 
  FileText,
  Plus,
  Calendar,
  ExternalLink,
  Loader2
} from 'lucide-react';
import type { NewsItem } from '@/types';
import { toast } from 'sonner';

export default function News() {
  const { hasRole } = useAuth();
  const { fetchWithAuth } = useApi();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newArticle, setNewArticle] = useState({
    title: '',
    content: '',
    category: 'Market News',
    source: ''
  });

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      setIsLoading(true);
      const data = await fetchWithAuth('/news');
      setNews(data);
    } catch (error) {
      toast.error('Failed to load news');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNews = async () => {
    try {
      await fetchWithAuth('/news', {
        method: 'POST',
        body: JSON.stringify(newArticle)
      });
      toast.success('News article added');
      setShowAddDialog(false);
      setNewArticle({ title: '', content: '', category: 'Market News', source: '' });
      fetchNews();
    } catch (error) {
      toast.error('Failed to add news');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Risk Alert':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'Regulation':
        return <FileText className="w-5 h-5 text-blue-500" />;
      case 'Market News':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      default:
        return <Newspaper className="w-5 h-5 text-gray-500" />;
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Risk Alert':
        return 'bg-yellow-100 text-yellow-800';
      case 'Regulation':
        return 'bg-blue-100 text-blue-800';
      case 'Market News':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">News & Alerts</h1>
          <p className="text-muted-foreground">Stay updated with market news and regulatory changes</p>
        </div>
        {hasRole(['admin']) && (
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add News
          </Button>
        )}
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {news.map((item) => (
          <Card key={item.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getCategoryIcon(item.category)}
                  <Badge className={getCategoryBadgeClass(item.category)}>
                    {item.category}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(item.publishedAt).toLocaleDateString()}
                </span>
              </div>
              <CardTitle className="text-lg mt-2">{item.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-3">
                {item.content}
              </p>
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-muted-foreground">
                  Source: {item.source}
                </span>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="w-4 h-4 mr-1" />
                  Read More
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {news.length === 0 && (
        <div className="text-center py-12">
          <Newspaper className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">No news available</h3>
          <p className="text-muted-foreground">Check back later for updates</p>
        </div>
      )}

      {/* Add News Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add News Article</DialogTitle>
            <DialogDescription>
              Create a new news article or alert for users.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={newArticle.title}
                onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                placeholder="Enter news title"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <select
                value={newArticle.category}
                onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background"
              >
                <option value="Market News">Market News</option>
                <option value="Regulation">Regulation</option>
                <option value="Risk Alert">Risk Alert</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Input
                value={newArticle.source}
                onChange={(e) => setNewArticle({ ...newArticle, source: e.target.value })}
                placeholder="e.g., RBI, Financial Times"
              />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea
                value={newArticle.content}
                onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })}
                placeholder="Enter news content..."
                rows={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddNews}>Publish</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
