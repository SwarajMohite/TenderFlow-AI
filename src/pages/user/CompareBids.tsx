import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { GitCompare, AlertTriangle, CheckCircle, XCircle, FileText } from 'lucide-react';

interface ComparisonResult {
  section: string;
  status: 'match' | 'missing' | 'different';
  details: string;
}

// Mock comparison analysis
const generateComparison = (currentBid: string, previousBid: string): ComparisonResult[] => {
  const sections = [
    'Executive Summary',
    'Technical Approach',
    'Project Timeline',
    'Team Qualifications',
    'Financial Proposal',
    'Quality Assurance',
    'Risk Management',
    'References',
  ];

  return sections.map((section) => {
    const random = Math.random();
    if (random > 0.7) {
      return {
        section,
        status: 'missing' as const,
        details: `This section is missing from your current bid. Consider adding it for completeness.`,
      };
    } else if (random > 0.4) {
      return {
        section,
        status: 'different' as const,
        details: `Content differs from previous bid. Review for consistency.`,
      };
    }
    return {
      section,
      status: 'match' as const,
      details: `Section content is consistent with previous submissions.`,
    };
  });
};

export default function CompareBids() {
  const { user } = useAuth();
  const { getBidsByUser, getUserSavedBids, getTenderById } = useData();
  const [currentBidId, setCurrentBidId] = useState('');
  const [previousBidId, setPreviousBidId] = useState('');
  const [comparisonResults, setComparisonResults] = useState<ComparisonResult[]>([]);

  const userBids = user ? getBidsByUser(user.id) : [];
  const savedBids = user ? getUserSavedBids(user.id) : [];

  const allBidsAndTemplates = [
    ...userBids.map((b) => ({
      id: b.id,
      label: `Bid: ${getTenderById(b.tenderId)?.title?.slice(0, 30) || b.id}`,
      content: b.content,
    })),
    ...savedBids.map((b) => ({
      id: b.id,
      label: `Template: ${b.name}`,
      content: b.content,
    })),
  ];

  const handleCompare = () => {
    const current = allBidsAndTemplates.find((b) => b.id === currentBidId);
    const previous = allBidsAndTemplates.find((b) => b.id === previousBidId);

    if (current && previous) {
      const results = generateComparison(current.content, previous.content);
      setComparisonResults(results);
    }
  };

  const statusIcon = {
    match: <CheckCircle className="w-5 h-5 text-green-600" />,
    missing: <XCircle className="w-5 h-5 text-destructive" />,
    different: <AlertTriangle className="w-5 h-5 text-amber-600" />,
  };

  const statusLabel = {
    match: 'Consistent',
    missing: 'Missing',
    different: 'Review Needed',
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Compare Bids"
        subtitle="Identify gaps and inconsistencies between bids"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Selection Panel */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitCompare className="w-5 h-5" />
              Select Bids to Compare
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Bid / Template</label>
                <Select value={currentBidId} onValueChange={setCurrentBidId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select current bid" />
                  </SelectTrigger>
                  <SelectContent>
                    {allBidsAndTemplates.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Compare Against</label>
                <Select value={previousBidId} onValueChange={setPreviousBidId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select previous bid" />
                  </SelectTrigger>
                  <SelectContent>
                    {allBidsAndTemplates
                      .filter((b) => b.id !== currentBidId)
                      .map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleCompare}
                disabled={!currentBidId || !previousBidId}
              >
                <GitCompare className="w-4 h-4 mr-2" />
                Compare
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Comparison Results */}
        {comparisonResults.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Comparison Results</CardTitle>
              <CardDescription>
                Review the analysis of your bid content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {comparisonResults.map((result) => (
                  <div
                    key={result.section}
                    className={`p-4 rounded-lg border ${
                      result.status === 'match'
                        ? 'border-green-200 bg-green-50'
                        : result.status === 'missing'
                        ? 'border-destructive/30 bg-destructive/5'
                        : 'border-amber-200 bg-amber-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-foreground">{result.section}</span>
                      <div className="flex items-center gap-2">
                        {statusIcon[result.status]}
                        <Badge
                          variant="outline"
                          className={
                            result.status === 'match'
                              ? 'border-green-300 text-green-700'
                              : result.status === 'missing'
                              ? 'border-destructive/50 text-destructive'
                              : 'border-amber-300 text-amber-700'
                          }
                        >
                          {statusLabel[result.status]}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{result.details}</p>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Summary</h4>
                <div className="flex gap-6 text-sm">
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    {comparisonResults.filter((r) => r.status === 'match').length} Consistent
                  </span>
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    {comparisonResults.filter((r) => r.status === 'different').length} Need Review
                  </span>
                  <span className="flex items-center gap-1">
                    <XCircle className="w-4 h-4 text-destructive" />
                    {comparisonResults.filter((r) => r.status === 'missing').length} Missing
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            icon={<FileText className="w-8 h-8 text-muted-foreground" />}
            title="No comparison yet"
            description="Select two bids or templates above to see a detailed comparison analysis."
          />
        )}
      </div>
    </div>
  );
}
