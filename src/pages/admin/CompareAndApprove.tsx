import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { 
  BarChart3, 
  CheckCircle, 
  Star, 
  GitCompare,
  Trophy,
  FileText,
} from 'lucide-react';

export default function CompareAndApprove() {
  const [searchParams] = useSearchParams();
  const initialTender = searchParams.get('tender') || '';
  
  const { tenders, bids, getBidsByTender, approveBid } = useData();
  const { toast } = useToast();

  const [selectedTender, setSelectedTender] = useState(initialTender);
  const [selectedBids, setSelectedBids] = useState<string[]>([]);
  const [bidToApprove, setBidToApprove] = useState<string | null>(null);

  const activeTenders = tenders.filter((t) => t.status === 'active' || t.status === 'closed');
  const tenderBids = selectedTender 
    ? getBidsByTender(selectedTender).filter((b) => b.status === 'submitted')
    : [];

  const toggleBidSelection = (bidId: string) => {
    setSelectedBids((prev) =>
      prev.includes(bidId)
        ? prev.filter((id) => id !== bidId)
        : [...prev, bidId]
    );
  };

  const handleApprove = () => {
    if (!bidToApprove || !selectedTender) return;

    approveBid(bidToApprove, selectedTender);
    setBidToApprove(null);
    setSelectedBids([]);

    toast({
      title: 'Bid Approved!',
      description: 'The winning bid has been approved and the tender is now complete.',
    });
  };

  const selectedBidsData = tenderBids.filter((b) => selectedBids.includes(b.id));
  const tender = tenders.find((t) => t.id === selectedTender);

  // Mock comparison metrics
  const getComparisonMetrics = (bid: typeof bids[0]) => ({
    technicalScore: Math.floor((bid.score || 70) * 0.4 + Math.random() * 20),
    financialScore: Math.floor((bid.score || 70) * 0.3 + Math.random() * 15),
    experienceScore: Math.floor((bid.score || 70) * 0.3 + Math.random() * 10),
    overallScore: bid.score || Math.floor(70 + Math.random() * 25),
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Compare & Approve Bids"
        subtitle="Evaluate and select winning bids"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Tender Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Select Tender for Evaluation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedTender} onValueChange={setSelectedTender}>
              <SelectTrigger className="max-w-md">
                <SelectValue placeholder="Choose a tender..." />
              </SelectTrigger>
              <SelectContent>
                {activeTenders.map((tender) => (
                  <SelectItem key={tender.id} value={tender.id}>
                    <div className="flex items-center gap-2">
                      <span>{tender.title}</span>
                      <StatusBadge status={tender.status} className="scale-90" />
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedTender && tender ? (
          <>
            {/* Bids List */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{tender.title}</CardTitle>
                    <CardDescription>
                      {tenderBids.length} submitted bid{tenderBids.length !== 1 ? 's' : ''} • Select bids to compare
                    </CardDescription>
                  </div>
                  <StatusBadge status={tender.status} />
                </div>
              </CardHeader>
              <CardContent>
                {tenderBids.length > 0 ? (
                  <div className="space-y-3">
                    {tenderBids
                      .sort((a, b) => (b.score || 0) - (a.score || 0))
                      .map((bid, index) => {
                        const metrics = getComparisonMetrics(bid);
                        const isSelected = selectedBids.includes(bid.id);

                        return (
                          <div
                            key={bid.id}
                            className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
                              isSelected ? 'border-primary bg-primary/5' : 'border-border'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => toggleBidSelection(bid.id)}
                              />
                              <div className="flex items-center gap-3">
                                {index === 0 && (
                                  <Trophy className="w-5 h-5 text-amber-500" />
                                )}
                                <div>
                                  <p className="font-medium text-foreground">
                                    Bidder {bid.userId.toUpperCase().slice(-6)}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    Rank #{index + 1}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-amber-500" />
                                  <span className="font-bold text-lg">{metrics.overallScore}</span>
                                  <span className="text-sm text-muted-foreground">/100</span>
                                </div>
                              </div>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => setBidToApprove(bid.id)}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <EmptyState
                    icon={<FileText className="w-8 h-8 text-muted-foreground" />}
                    title="No submitted bids"
                    description="No bids have been submitted for this tender yet."
                  />
                )}
              </CardContent>
            </Card>

            {/* Comparison Panel */}
            {selectedBidsData.length > 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GitCompare className="w-5 h-5" />
                    Comparison View
                  </CardTitle>
                  <CardDescription>
                    Side-by-side comparison of selected bids
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedBidsData.map((bid) => {
                      const metrics = getComparisonMetrics(bid);
                      return (
                        <div
                          key={bid.id}
                          className="p-4 rounded-lg border border-border"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <span className="font-medium">
                              Bidder {bid.userId.toUpperCase().slice(-6)}
                            </span>
                            <Badge variant="outline">
                              <Star className="w-3 h-3 mr-1" />
                              {metrics.overallScore}
                            </Badge>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">Technical</span>
                                <span className="font-medium">{metrics.technicalScore}%</span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-primary rounded-full"
                                  style={{ width: `${metrics.technicalScore}%` }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">Financial</span>
                                <span className="font-medium">{metrics.financialScore}%</span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-green-500 rounded-full"
                                  style={{ width: `${metrics.financialScore}%` }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">Experience</span>
                                <span className="font-medium">{metrics.experienceScore}%</span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-amber-500 rounded-full"
                                  style={{ width: `${metrics.experienceScore}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <Button
                            className="w-full mt-4"
                            onClick={() => setBidToApprove(bid.id)}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve This Bid
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <EmptyState
            icon={<BarChart3 className="w-8 h-8 text-muted-foreground" />}
            title="Select a tender"
            description="Choose a tender from the dropdown above to view and compare bids."
          />
        )}
      </div>

      {/* Approve Confirmation */}
      <ConfirmDialog
        open={!!bidToApprove}
        onOpenChange={() => setBidToApprove(null)}
        title="Approve This Bid?"
        description="This will mark the selected bid as approved and close the tender. All other bids will be automatically rejected. This action cannot be undone."
        confirmLabel="Approve & Complete Tender"
        onConfirm={handleApprove}
      />
    </div>
  );
}
