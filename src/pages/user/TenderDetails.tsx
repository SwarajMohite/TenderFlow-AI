import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { TenderChatbot } from '@/components/bidder/TenderChatbot';
import { 
  Calendar, 
  FileText, 
  Edit, 
  Save, 
  Send, 
  ArrowLeft,
  CheckCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';

export default function TenderDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getTenderById, getBidsByTender, createBid, updateBid, submitBid } = useData();
  const { toast } = useToast();

  const [bidContent, setBidContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const tender = id ? getTenderById(id) : undefined;
  const bidsForTender = id ? getBidsByTender(id) : [];
  const userBid = bidsForTender.find((b) => b.userId === user?.id);

  useEffect(() => {
    if (userBid) {
      setBidContent(userBid.content);
    }
  }, [userBid]);

  if (!tender) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <AppHeader title="Tender Not Found" />
        <div className="flex-1 flex items-center justify-center">
          <EmptyState
            icon={<FileText className="w-8 h-8 text-muted-foreground" />}
            title="Tender not found"
            description="The tender you're looking for doesn't exist or has been removed."
            action={
              <Button asChild>
                <Link to="/tenders">Back to Tenders</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const daysLeft = Math.ceil(
    (new Date(tender.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );
  const isExpired = daysLeft < 0;
  const isUrgent = daysLeft <= 7 && daysLeft >= 0;
  const canEdit = !userBid || userBid.status === 'draft';
  const isSubmitted = userBid?.status === 'submitted';
  const isApproved = userBid?.status === 'approved';

  const handleSaveDraft = async () => {
    if (!user || !id) return;

    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 300)); // Simulate API delay

    if (userBid) {
      updateBid(userBid.id, { content: bidContent });
    } else {
      createBid({
        tenderId: id,
        userId: user.id,
        content: bidContent,
        status: 'draft',
      });
    }

    setIsSaving(false);
    setIsEditing(false);
    toast({
      title: 'Draft Saved',
      description: 'Your bid draft has been saved successfully.',
    });
  };

  const handleSubmit = () => {
    if (!userBid) {
      // Create and submit in one go
      if (!user || !id) return;
      const newBid = createBid({
        tenderId: id,
        userId: user.id,
        content: bidContent,
        status: 'draft',
      });
      submitBid(newBid.id);
    } else {
      updateBid(userBid.id, { content: bidContent });
      submitBid(userBid.id);
    }

    setShowSubmitDialog(false);
    setIsEditing(false);
    toast({
      title: 'Bid Submitted!',
      description: 'Your bid has been submitted for evaluation.',
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title={tender.title}
        subtitle={`Tender ID: ${tender.id.toUpperCase().slice(-8)}`}
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Navigation Actions */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
          <Button variant="ghost" asChild>
            <Link to="/tenders">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tenders
            </Link>
          </Button>
          <Button
            className="w-full sm:w-auto"
            onClick={() => navigate(`/tenders/${tender.id}/analysis`)}
          >
            Analyze Tender (AI Assisted)
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="details">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="details">Tender Details</TabsTrigger>
                <TabsTrigger value="bid">Your Bid</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Tender Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Description</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{tender.description}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Requirements</h4>
                      <div className="bg-muted p-4 rounded-lg">
                        <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-sans">
                          {tender.requirements}
                        </pre>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Published On</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(tender.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Deadline</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(tender.deadline).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="bid" className="mt-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Edit className="w-5 h-5" />
                          {userBid ? 'Your Bid' : 'Create Bid'}
                        </CardTitle>
                        <CardDescription>
                          {canEdit
                            ? 'Draft your proposal for this tender'
                            : 'Your bid has been submitted'}
                        </CardDescription>
                      </div>
                      {userBid && <StatusBadge status={userBid.status} />}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {isSubmitted || isApproved ? (
                      <div>
                        <div className="bg-muted p-4 rounded-lg mb-4">
                          <pre className="text-sm whitespace-pre-wrap font-sans">{bidContent}</pre>
                        </div>
                        {userBid?.remarks && (
                          <div className="bg-accent p-4 rounded-lg">
                            <p className="text-sm font-medium mb-1">Evaluator Remarks:</p>
                            <p className="text-sm text-muted-foreground">{userBid.remarks}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <Textarea
                          placeholder="Write your bid proposal here...

# Executive Summary
[Brief overview of your proposal]

# Technical Approach
[Detailed methodology and approach]

# Timeline
[Project milestones and schedule]

# Financial Proposal
[Budget breakdown]"
                          value={bidContent}
                          onChange={(e) => setBidContent(e.target.value)}
                          className="min-h-[400px] font-mono text-sm"
                          disabled={isExpired}
                        />

                        {!isExpired && (
                          <div className="flex justify-end gap-3">
                            <Button 
                              variant="outline" 
                              onClick={handleSaveDraft}
                              disabled={isSaving || !bidContent.trim()}
                            >
                              <Save className="w-4 h-4 mr-2" />
                              Save Draft
                            </Button>
                            <Button 
                              onClick={() => setShowSubmitDialog(true)}
                              disabled={!bidContent.trim()}
                            >
                              <Send className="w-4 h-4 mr-2" />
                              Submit Bid
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tender Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <StatusBadge status={tender.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Deadline</span>
                  <span className="text-sm font-medium">
                    {new Date(tender.deadline).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t">
                  {isExpired ? (
                    <Badge variant="destructive" className="w-full justify-center py-2">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Deadline Passed
                    </Badge>
                  ) : isUrgent ? (
                    <Badge variant="outline" className="w-full justify-center py-2 border-destructive text-destructive">
                      <Clock className="w-4 h-4 mr-2" />
                      {daysLeft} Days Left - Urgent!
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="w-full justify-center py-2">
                      <Calendar className="w-4 h-4 mr-2" />
                      {daysLeft} Days Remaining
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Your Bid Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Your Bid Status</CardTitle>
              </CardHeader>
              <CardContent>
                {userBid ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      {isApproved ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : isSubmitted ? (
                        <Clock className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Edit className="w-5 h-5 text-muted-foreground" />
                      )}
                      <span className="font-medium">
                        {isApproved ? 'Congratulations! Your bid was approved' : 
                         isSubmitted ? 'Awaiting Evaluation' : 
                         'Draft in progress'}
                      </span>
                    </div>
                    {userBid.score && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Score</span>
                        <span className="font-medium">{userBid.score}/100</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    You haven't started a bid for this tender yet.
                  </p>
                )}
              </CardContent>
            </Card>

            <TenderChatbot tenderId={tender.id} tenderTitle={tender.title} />
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      <ConfirmDialog
        open={showSubmitDialog}
        onOpenChange={setShowSubmitDialog}
        title="Submit Your Bid?"
        description="Once submitted, your bid cannot be edited. Make sure you've reviewed all details before proceeding."
        confirmLabel="Submit Bid"
        onConfirm={handleSubmit}
      />
    </div>
  );
}
