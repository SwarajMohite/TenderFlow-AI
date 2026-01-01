import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Save, Plus, Trash2, FileText, Copy } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function SavedBids() {
  const { user } = useAuth();
  const { getUserSavedBids, saveBidTemplate, deleteSavedBid } = useData();
  const { toast } = useToast();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedBidId, setSelectedBidId] = useState<string | null>(null);
  const [newBidName, setNewBidName] = useState('');
  const [newBidContent, setNewBidContent] = useState('');

  const savedBids = user ? getUserSavedBids(user.id) : [];

  const handleCreateTemplate = () => {
    if (!user || !newBidName.trim() || !newBidContent.trim()) return;

    saveBidTemplate({
      userId: user.id,
      name: newBidName,
      content: newBidContent,
    });

    setShowCreateDialog(false);
    setNewBidName('');
    setNewBidContent('');
    toast({
      title: 'Template Saved',
      description: 'Your bid template has been saved successfully.',
    });
  };

  const handleDelete = () => {
    if (!selectedBidId) return;
    deleteSavedBid(selectedBidId);
    setShowDeleteDialog(false);
    setSelectedBidId(null);
    toast({
      title: 'Template Deleted',
      description: 'The bid template has been removed.',
    });
  };

  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: 'Copied!',
      description: 'Bid content copied to clipboard.',
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Saved Bids"
        subtitle="Manage your bid templates and previous submissions"
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Action Bar */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-muted-foreground">
            {savedBids.length} saved template{savedBids.length !== 1 ? 's' : ''}
          </p>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Template
          </Button>
        </div>

        {/* Templates Grid */}
        {savedBids.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {savedBids.map((bid) => (
              <Card key={bid.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{bid.name}</CardTitle>
                      <CardDescription>
                        Created: {new Date(bid.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-3 rounded-lg mb-4 max-h-32 overflow-y-auto">
                    <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-sans">
                      {bid.content.slice(0, 300)}
                      {bid.content.length > 300 ? '...' : ''}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleCopyContent(bid.content)}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        setSelectedBidId(bid.id);
                        setShowDeleteDialog(true);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Save className="w-8 h-8 text-muted-foreground" />}
            title="No saved templates"
            description="Create bid templates to reuse them across different tenders."
            action={
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Template
              </Button>
            }
          />
        )}
      </div>

      {/* Create Template Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Bid Template</DialogTitle>
            <DialogDescription>
              Save a bid template to reuse across different tenders
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Template Name</Label>
              <Input
                id="name"
                placeholder="e.g., Infrastructure Project Template"
                value={newBidName}
                onChange={(e) => setNewBidName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Template Content</Label>
              <Textarea
                id="content"
                placeholder="Enter your bid template content..."
                value={newBidContent}
                onChange={(e) => setNewBidContent(e.target.value)}
                className="min-h-[300px] font-mono text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateTemplate}
              disabled={!newBidName.trim() || !newBidContent.trim()}
            >
              <Save className="w-4 h-4 mr-2" />
              Save Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Template?"
        description="This action cannot be undone. The template will be permanently removed."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </div>
  );
}
