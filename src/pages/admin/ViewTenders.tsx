import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  FileText, 
  Search, 
  Calendar, 
  Eye,
  Send,
  XCircle,
  Plus,
} from 'lucide-react';
import { TenderStatus } from '@/types';

export default function ViewTenders() {
  const { tenders, publishTender, closeTender, getBidsByTender } = useData();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTenderId, setSelectedTenderId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'publish' | 'close' | null>(null);

  const filterTenders = (status: TenderStatus | 'all') => {
    return tenders.filter((tender) => {
      const matchesSearch = 
        tender.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tender.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = status === 'all' || tender.status === status;
      return matchesSearch && matchesStatus;
    });
  };

  const handleAction = async () => {
    if (!selectedTenderId || !actionType) return;

    try {
      if (actionType === 'publish') {
        await publishTender(selectedTenderId);
        toast({
          title: 'Tender Published',
          description: 'The tender is now live and accepting bids.',
        });
      } else {
        await closeTender(selectedTenderId);
        toast({
          title: 'Tender Closed',
          description: 'The tender has been closed for submissions.',
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: 'Action failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSelectedTenderId(null);
      setActionType(null);
    }
  };

  const TenderCard = ({ tender }: { tender: typeof tenders[0] }) => {
    const bidCount = getBidsByTender(tender.id).length;
    const daysLeft = Math.ceil(
      (new Date(tender.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-semibold text-lg text-foreground truncate">
                  {tender.title}
                </h3>
                <StatusBadge status={tender.status} />
              </div>
              
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {tender.description}
              </p>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Deadline: {new Date(tender.deadline).toLocaleDateString()}
                  {daysLeft > 0 && ` (${daysLeft} days)`}
                </span>
                <span>
                  <strong className="text-foreground">{bidCount}</strong> bid{bidCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {tender.status === 'draft' && (
                <Button 
                  size="sm"
                  onClick={() => {
                    setSelectedTenderId(tender.id);
                    setActionType('publish');
                  }}
                >
                  <Send className="w-4 h-4 mr-1" />
                  Publish
                </Button>
              )}
              {tender.status === 'active' && (
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedTenderId(tender.id);
                    setActionType('close');
                  }}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Close
                </Button>
              )}
              <Button variant="ghost" size="sm" asChild>
                <Link to={`/admin/compare?tender=${tender.id}`}>
                  <Eye className="w-4 h-4 mr-1" />
                  View Bids
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Manage Tenders"
        subtitle="View and manage all tenders"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tenders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button asChild>
            <Link to="/admin/upload-tender">
              <Plus className="w-4 h-4 mr-2" />
              New Tender
            </Link>
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All ({tenders.length})</TabsTrigger>
            <TabsTrigger value="draft">Draft ({filterTenders('draft').length})</TabsTrigger>
            <TabsTrigger value="active">Active ({filterTenders('active').length})</TabsTrigger>
            <TabsTrigger value="closed">Closed ({filterTenders('closed').length})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({filterTenders('approved').length})</TabsTrigger>
          </TabsList>

          {(['all', 'draft', 'active', 'closed', 'approved'] as const).map((tab) => (
            <TabsContent key={tab} value={tab} className="mt-4">
              {filterTenders(tab).length > 0 ? (
                <div className="space-y-4">
                  {filterTenders(tab).map((tender) => (
                    <TenderCard key={tender.id} tender={tender} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<FileText className="w-8 h-8 text-muted-foreground" />}
                  title={`No ${tab === 'all' ? '' : tab} tenders`}
                  description={
                    searchQuery
                      ? 'Try adjusting your search query'
                      : 'Create a new tender to get started'
                  }
                />
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <ConfirmDialog
        open={!!selectedTenderId && !!actionType}
        onOpenChange={() => {
          setSelectedTenderId(null);
          setActionType(null);
        }}
        title={actionType === 'publish' ? 'Publish Tender?' : 'Close Tender?'}
        description={
          actionType === 'publish'
            ? 'The tender will be visible to all users and open for bidding.'
            : 'No more bids will be accepted. You can still evaluate existing bids.'
        }
        confirmLabel={actionType === 'publish' ? 'Publish' : 'Close'}
        onConfirm={handleAction}
        variant={actionType === 'close' ? 'destructive' : 'default'}
      />
    </div>
  );
}
