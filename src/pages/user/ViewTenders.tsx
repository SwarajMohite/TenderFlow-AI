import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'react-router-dom';
import { FileText, Search, Calendar, ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Tender } from '@/types';

export default function ViewTenders() {
  const { tenders } = useData();
  const [searchQuery, setSearchQuery] = useState('');

  const matchesSearch = (tender: Tender) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      tender.title.toLowerCase().includes(query) ||
      tender.description.toLowerCase().includes(query)
    );
  };

  const activeTenders = useMemo(
    () => tenders.filter((tender) => tender.status === 'active'),
    [tenders]
  );
  const previousTenders = useMemo(
    () => tenders.filter((tender) => tender.status !== 'active'),
    [tenders]
  );

  const filteredActive = useMemo(
    () => activeTenders.filter(matchesSearch),
    [activeTenders, searchQuery]
  );
  const filteredPrevious = useMemo(
    () => previousTenders.filter(matchesSearch),
    [previousTenders, searchQuery]
  );
  const filteredAll = useMemo(
    () => tenders.filter(matchesSearch),
    [tenders, searchQuery]
  );

  const defaultTab = filteredActive.length > 0
    ? 'active'
    : filteredPrevious.length > 0
    ? 'previous'
    : 'all';

  const renderTenderList = (list: Tender[], emptyTitle: string, emptyMessage: string) => {
    if (list.length === 0) {
      return (
        <EmptyState
          icon={<FileText className="w-8 h-8 text-muted-foreground" />}
          title={emptyTitle}
          description={
            searchQuery
              ? 'Try adjusting your search query'
              : emptyMessage
          }
        />
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {list.map((tender) => {
          const daysLeft = Math.ceil(
            (new Date(tender.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
          );
          const isUrgent = daysLeft <= 7 && tender.status === 'active';

          return (
            <Card key={tender.id} className="hover:shadow-lg transition-all duration-200">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg line-clamp-2">{tender.title}</CardTitle>
                  </div>
                  <StatusBadge status={tender.status} />
                </div>
                <CardDescription className="line-clamp-2 mt-2">
                  {tender.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className={`w-4 h-4 ${isUrgent ? 'text-destructive' : 'text-muted-foreground'}`} />
                  <span className={`text-sm ${isUrgent ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                    {tender.deadline
                      ? daysLeft > 0
                        ? `${daysLeft} days left`
                        : 'Deadline passed'
                      : 'No deadline set'}
                  </span>
                </div>

                <div className="text-sm text-muted-foreground mb-4">
                  <p className="font-medium text-foreground mb-1">Requirements:</p>
                  <p className="line-clamp-2">{tender.requirements.split('\n')[0] || 'See details for full scope'}</p>
                </div>

                <Button className="w-full" asChild>
                  <Link to={`/tenders/${tender.id}`}>
                    View Details & Bid
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Active Tenders"
        subtitle="Browse and bid on available tenders"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tenders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Tabs defaultValue={defaultTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="active">
              Active ({filteredActive.length})
            </TabsTrigger>
            <TabsTrigger value="previous">
              Previous ({filteredPrevious.length})
            </TabsTrigger>
            <TabsTrigger value="all">
              All ({filteredAll.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {renderTenderList(filteredActive, 'No active tenders', 'There are no open tenders right now. Check back soon!')}
          </TabsContent>
          <TabsContent value="previous">
            {renderTenderList(filteredPrevious, 'No previous tenders', 'You have not participated in any previous tenders yet.')}
          </TabsContent>
          <TabsContent value="all">
            {renderTenderList(filteredAll, 'No tenders available', 'There are no tenders in the system yet.')}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
