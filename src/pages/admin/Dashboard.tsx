import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Users, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  Upload,
  BarChart3,
} from 'lucide-react';

export default function AdminDashboard() {
  const { tenders, bids } = useData();

  const activeTenders = tenders.filter((t) => t.status === 'active');
  const draftTenders = tenders.filter((t) => t.status === 'draft');
  const submittedBids = bids.filter((b) => b.status === 'submitted');
  const approvedTenders = tenders.filter((t) => t.status === 'approved');

  const stats = [
    {
      label: 'Active Tenders',
      value: activeTenders.length,
      icon: FileText,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Pending Bids',
      value: submittedBids.length,
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
    },
    {
      label: 'Draft Tenders',
      value: draftTenders.length,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      label: 'Completed',
      value: approvedTenders.length,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  ];

  const recentTenders = [...tenders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const pendingBidsWithTenders = submittedBids.map((bid) => ({
    ...bid,
    tender: tenders.find((t) => t.id === bid.tenderId),
  }));

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Admin Dashboard"
        subtitle="Manage tenders and evaluate bids"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Tenders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Tenders</CardTitle>
                <CardDescription>Latest tender activities</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/admin/tenders">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentTenders.map((tender) => (
                  <div
                    key={tender.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{tender.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Created: {new Date(tender.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={tender.status} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pending Evaluations */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Pending Evaluations</CardTitle>
                <CardDescription>Bids awaiting review</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/admin/users-bids">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingBidsWithTenders.slice(0, 5).map((bid) => (
                  <div
                    key={bid.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {bid.tender?.title || 'Unknown Tender'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Submitted: {new Date(bid.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={bid.status} />
                  </div>
                ))}
                {pendingBidsWithTenders.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No pending bids to evaluate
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
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/admin/upload-tender">
                  <Upload className="w-5 h-5" />
                  <span>Create Tender</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/admin/tenders">
                  <FileText className="w-5 h-5" />
                  <span>View All Tenders</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/admin/users-bids">
                  <Users className="w-5 h-5" />
                  <span>Review Bids</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" asChild>
                <Link to="/admin/compare">
                  <BarChart3 className="w-5 h-5" />
                  <span>Compare & Approve</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
