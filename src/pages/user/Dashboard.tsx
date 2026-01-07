import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { FileText, ClipboardList, TrendingUp, Clock, ArrowRight } from 'lucide-react';

export default function UserDashboard() {
  const { user } = useAuth();
  const { tenders, getBidsByUser } = useData();

  const activeTenders = tenders.filter((tender) => tender.status === 'active');
  const previousTenders = tenders.filter((tender) => tender.status !== 'active');
  const upcomingActive = [...activeTenders].sort((a, b) => {
    const aTime = a.deadline ? new Date(a.deadline).getTime() : Number.POSITIVE_INFINITY;
    const bTime = b.deadline ? new Date(b.deadline).getTime() : Number.POSITIVE_INFINITY;
    return aTime - bTime;
  });
  const recentPrevious = [...previousTenders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const userBids = user ? getBidsByUser(user.id) : [];
  const submittedBids = userBids.filter((b) => b.status === 'submitted');
  const draftBids = userBids.filter((b) => b.status === 'draft');
  const approvedBids = userBids.filter((b) => b.status === 'approved');

  const stats = [
    {
      label: 'Active Tenders',
      value: activeTenders.length,
      icon: FileText,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Your Submissions',
      value: submittedBids.length,
      icon: ClipboardList,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      label: 'Draft Bids',
      value: draftBids.length,
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
    },
    {
      label: 'Won Tenders',
      value: approvedBids.length,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'User'}!`}
        subtitle="Here's what's happening with your tenders"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Active Tenders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Active Tenders</CardTitle>
                <CardDescription>Tenders open for bidding</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/tenders">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingActive.slice(0, 3).map((tender) => (
                  <Link
                    key={tender.id}
                    to={`/tenders/${tender.id}`}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{tender.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Deadline: {new Date(tender.deadline).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={tender.status} />
                  </Link>
                ))}
                {activeTenders.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No active tenders at the moment
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Previous Tenders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Previous Tenders</CardTitle>
                <CardDescription>Closed, approved, or draft tenders</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/tenders">
                  Browse <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentPrevious.slice(0, 3).map((tender) => (
                  <div
                    key={tender.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{tender.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Updated: {new Date(tender.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={tender.status} />
                  </div>
                ))}
                {previousTenders.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No previous tenders found yet.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Your Recent Bids */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Your Recent Bids</CardTitle>
                <CardDescription>Track your bid submissions</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/my-bids">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {userBids.slice(0, 3).map((bid) => (
                  <div
                    key={bid.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        Bid #{bid.id.slice(-6).toUpperCase()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Updated: {new Date(bid.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={bid.status} />
                  </div>
                ))}
                {userBids.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No bids yet. Start by exploring active tenders!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to get you started</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/tenders">
                  <FileText className="w-5 h-5" />
                  <span>Browse Tenders</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/saved-bids">
                  <ClipboardList className="w-5 h-5" />
                  <span>Manage Saved Bids</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/prepare-bid">
                  <TrendingUp className="w-5 h-5" />
                  <span>Prepare New Bid</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/compare-bids">
                  <Clock className="w-5 h-5" />
                  <span>Compare Bids</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
