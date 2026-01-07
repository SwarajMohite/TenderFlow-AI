import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Upload, Save, Send, Calendar } from 'lucide-react';

export default function UploadTender() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createTender, publishTender } = useData();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState('');
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isValid = title.trim() && description.trim() && requirements.trim() && deadline;

  const handleSaveDraft = async () => {
    if (!user || !isValid || isSaving) return;

    setIsSaving(true);
    try {
      await createTender({
        title,
        description,
        requirements,
        deadline,
        status: 'draft',
        createdBy: user.id,
      });

      toast({
        title: 'Draft Saved',
        description: 'Tender saved as draft successfully.',
      });
      navigate('/admin/tenders');
    } catch (error) {
      console.error(error);
      toast({
        title: 'Failed to save draft',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!user || !isValid || isSaving) return;

    setIsSaving(true);
    try {
      const tender = await createTender({
        title,
        description,
        requirements,
        deadline,
        status: 'draft',
        createdBy: user.id,
      });

      await publishTender(tender.id);
      setShowPublishDialog(false);

      toast({
        title: 'Tender Published!',
        description: 'The tender is now live and accepting bids.',
      });
      navigate('/admin/tenders');
    } catch (error) {
      console.error(error);
      toast({
        title: 'Failed to publish tender',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Create New Tender"
        subtitle="Publish a new tender for bidding"
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Tender Details
              </CardTitle>
              <CardDescription>
                Fill in the details below to create a new tender
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Tender Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Highway Construction Project - Phase II"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Provide a detailed description of the project..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requirements">Requirements *</Label>
                <Textarea
                  id="requirements"
                  placeholder="List the eligibility criteria and requirements...

- Minimum experience required
- Certifications needed
- Financial requirements
- Technical capabilities"
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="min-h-[150px] font-mono text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline">Submission Deadline *</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="pl-10"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={handleSaveDraft}
                  disabled={isSaving || !isValid}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save as Draft
                </Button>
                <Button 
                  onClick={() => setShowPublishDialog(true)}
                  disabled={!isValid || isSaving}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Publish Tender
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        title="Publish Tender?"
        description="Once published, the tender will be visible to all users and open for bidding. You can still close it later."
        confirmLabel="Publish"
        onConfirm={handlePublish}
      />
    </div>
  );
}
