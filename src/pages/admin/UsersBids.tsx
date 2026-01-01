import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Users, Search, Star, FileText, Eye } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function UsersBids() {
  const { tenders, bids } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTender, setSelectedTender] = useState('all');
  const [selectedBid, setSelectedBid] = useState<typeof bids[0] | null>(null);

  const activeTenders = tenders.filter((t) => t.status === 'active' || t.status === 'closed');

  const filteredBids = bids.filter((bid) => {
    const matchesTender = selectedTender === 'all' || bid.tenderId === selectedTender;
    const tender = tenders.find((t) => t.id === bid.tenderId);
    const matchesSearch = 
      bid.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tender?.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTender && matchesSearch && bid.status !== 'draft';
  });

  // Group bids by tender
  const bidsByTender = filteredBids.reduce((acc, bid) => {
    if (!acc[bid.tenderId]) {
      acc[bid.tenderId] = [];
    }
    acc[bid.tenderId].push(bid);
    return acc;
  }, {} as Record<string, typeof bids>);

  // Sort bids within each group by score (highest first)
  Object.keys(bidsByTender).forEach((tenderId) => {
    bidsByTender[tenderId].sort((a, b) => (b.score || 0) - (a.score || 0));
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Users' Bids"
        subtitle="Review and evaluate submitted bids"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search bids..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={selectedTender} onValueChange={setSelectedTender}>
            <SelectTrigger className="w-72">
              <SelectValue placeholder="Filter by tender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tenders</SelectItem>
              {activeTenders.map((tender) => (
                <SelectItem key={tender.id} value={tender.id}>
                  {tender.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Bids by Tender */}
        {Object.keys(bidsByTender).length > 0 ? (
          <div className="space-y-6">
            {Object.entries(bidsByTender).map(([tenderId, tenderBids]) => {
              const tender = tenders.find((t) => t.id === tenderId);
              if (!tender) return null;

              return (
                <Card key={tenderId}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{tender.title}</CardTitle>
                        <CardDescription>
                          {tenderBids.length} bid{tenderBids.length !== 1 ? 's' : ''} submitted
                        </CardDescription>
                      </div>
                      <StatusBadge status={tender.status} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {tenderBids.map((bid, index) => (
                        <div
                          key={bid.id}
                          className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">
                                Bidder: {bid.userId.toUpperCase().slice(-6)}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Submitted: {new Date(bid.updatedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            {bid.score !== undefined && (
                              <Badge variant="outline" className="flex items-center gap-1">
                                <Star className="w-3 h-3" />
                                Score: {bid.score}/100
                              </Badge>
                            )}
                            <StatusBadge status={bid.status} />
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedBid(bid)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Users className="w-8 h-8 text-muted-foreground" />}
            title="No bids found"
            description={
              searchQuery || selectedTender !== 'all'
                ? 'Try adjusting your filters'
                : 'No bids have been submitted yet'
            }
          />
        )}
      </div>

      {/* Bid Detail Dialog */}
      <Dialog open={!!selectedBid} onOpenChange={() => setSelectedBid(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Bid Details</DialogTitle>
            <DialogDescription>
              Submitted by {selectedBid?.userId.toUpperCase().slice(-6)} on{' '}
              {selectedBid && new Date(selectedBid.updatedAt).toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <StatusBadge status={selectedBid?.status || 'draft'} />
              {selectedBid?.score !== undefined && (
                <Badge variant="outline">Score: {selectedBid.score}/100</Badge>
              )}
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <pre className="text-sm whitespace-pre-wrap font-sans">
                {selectedBid?.content}
              </pre>
            </div>
            {selectedBid?.remarks && (
              <div className="p-4 border rounded-lg">
                <p className="text-sm font-medium mb-1">Remarks:</p>
                <p className="text-sm text-muted-foreground">{selectedBid.remarks}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
