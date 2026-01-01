import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { FileText, Search, Calendar, ArrowRight } from 'lucide-react';
import { useState } from 'react';

export default function ViewTenders() {
  const { getActiveTenders } = useData();
  const [searchQuery, setSearchQuery] = useState('');

  const activeTenders = getActiveTenders();
  const filteredTenders = activeTenders.filter(
    (tender) =>
      tender.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tender.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

        {/* Tenders Grid */}
        {filteredTenders.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredTenders.map((tender) => {
              const daysLeft = Math.ceil(
                (new Date(tender.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              const isUrgent = daysLeft <= 7;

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
                        {daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed'}
                      </span>
                    </div>

                    <div className="text-sm text-muted-foreground mb-4">
                      <p className="font-medium text-foreground mb-1">Requirements:</p>
                      <p className="line-clamp-2">{tender.requirements.split('\n')[0]}</p>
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
        ) : (
          <EmptyState
            icon={<FileText className="w-8 h-8 text-muted-foreground" />}
            title="No tenders found"
            description={
              searchQuery
                ? "Try adjusting your search query"
                : "There are no active tenders at the moment. Check back later!"
            }
          />
        )}
      </div>
    </div>
  );
}
