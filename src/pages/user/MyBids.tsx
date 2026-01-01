import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ClipboardList, ArrowRight, Calendar, FileText } from 'lucide-react';

export default function MyBids() {
  const { user } = useAuth();
  const { getBidsByUser, getTenderById } = useData();

  const userBids = user ? getBidsByUser(user.id) : [];

  const sortedBids = [...userBids].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Your Bids"
        subtitle="Track the status of your submitted bids"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {sortedBids.length > 0 ? (
          <div className="space-y-4">
            {sortedBids.map((bid) => {
              const tender = getTenderById(bid.tenderId);
              
              return (
                <Card key={bid.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg text-foreground truncate">
                            {tender?.title || 'Unknown Tender'}
                          </h3>
                          <StatusBadge status={bid.status} />
                        </div>
                        
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {bid.content.slice(0, 200)}...
                        </p>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Updated: {new Date(bid.updatedAt).toLocaleDateString()}
                          </span>
                          {bid.score && (
                            <span className="flex items-center gap-1">
                              Score: <strong className="text-foreground">{bid.score}/100</strong>
                            </span>
                          )}
                        </div>

                        {bid.remarks && (
                          <div className="mt-3 p-3 bg-muted rounded-lg">
                            <p className="text-sm font-medium mb-1">Evaluator Feedback:</p>
                            <p className="text-sm text-muted-foreground">{bid.remarks}</p>
                          </div>
                        )}
                      </div>

                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/tenders/${bid.tenderId}`}>
                          View <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<ClipboardList className="w-8 h-8 text-muted-foreground" />}
            title="No bids yet"
            description="Start by browsing active tenders and submitting your first bid."
            action={
              <Button asChild>
                <Link to="/tenders">
                  <FileText className="w-4 h-4 mr-2" />
                  Browse Tenders
                </Link>
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
