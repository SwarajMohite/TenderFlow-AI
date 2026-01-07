import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { FilePlus, Wand2, Save, Send, Calendar, FileText } from 'lucide-react';

export default function CreateFromPrevious() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tenders, createTender, publishTender } = useData();
  const { toast } = useToast();

  const [selectedTender, setSelectedTender] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState('');
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const previousTenders = tenders.filter((t) => t.status !== 'draft');

  const handleSelectTender = (tenderId: string) => {
    setSelectedTender(tenderId);
    const tender = tenders.find((t) => t.id === tenderId);
    if (tender) {
      setTitle(`${tender.title} - New Phase`);
      setDescription(tender.description);
      setRequirements(tender.requirements);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 1000));

    // Mock AI enhancement
    setDescription((prev) => 
      prev + '\n\n[AI Enhanced: Updated specifications based on latest industry standards and lessons learned from previous phases.]'
    );
    setRequirements((prev) =>
      prev + '\n\n[AI Added Requirements]\n- Compliance with 2026 regulations\n- Enhanced safety protocols\n- Digital reporting capabilities'
    );

    setIsGenerating(false);
    toast({
      title: 'Content Generated',
      description: 'AI has enhanced the tender content.',
    });
  };

  const handleApplyPrompt = async () => {
    if (!promptInput.trim()) return;

    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 800));

    setDescription((prev) => 
      prev + `\n\n[Modified based on: "${promptInput}"]`
    );

    setPromptInput('');
    setIsGenerating(false);
    toast({
      title: 'Prompt Applied',
      description: 'Your modifications have been applied.',
    });
  };

  const isValid = title.trim() && description.trim() && requirements.trim() && deadline;

  const handleSaveDraft = async () => {
    if (!user || !isValid || isGenerating) return;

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
        description: 'New tender saved as draft.',
      });
      navigate('/admin/tenders');
    } catch (error) {
      console.error(error);
      toast({
        title: 'Failed to save draft',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handlePublish = async () => {
    if (!user || !isValid || isGenerating) return;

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
      toast({
        title: 'Tender Published!',
        description: 'The new tender is now live.',
      });
      navigate('/admin/tenders');
    } catch (error) {
      console.error(error);
      toast({
        title: 'Failed to publish tender',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Create from Previous"
        subtitle="Create a new tender based on existing templates"
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Source Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FilePlus className="w-5 h-5" />
                Source Tender
              </CardTitle>
              <CardDescription>
                Select a previous tender as base
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={selectedTender} onValueChange={handleSelectTender}>
                <SelectTrigger>
                  <SelectValue placeholder="Select tender..." />
                </SelectTrigger>
                <SelectContent>
                  {previousTenders.map((tender) => (
                    <SelectItem key={tender.id} value={tender.id}>
                      <div className="flex items-center gap-2">
                        <span className="truncate">{tender.title}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedTender && (
                <>
                  <Button 
                    className="w-full" 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                  >
                    <Wand2 className="w-4 h-4 mr-2" />
                    {isGenerating ? 'Generating...' : 'AI Enhance'}
                  </Button>

                  <div className="space-y-2">
                    <Label>Refinement Prompt</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g., Update for 2026..."
                        value={promptInput}
                        onChange={(e) => setPromptInput(e.target.value)}
                      />
                      <Button 
                        variant="outline"
                        onClick={handleApplyPrompt}
                        disabled={isGenerating || !promptInput.trim()}
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {previousTenders.length === 0 && (
                <EmptyState
                  icon={<FileText className="w-6 h-6 text-muted-foreground" />}
                  title="No previous tenders"
                  description="Create your first tender to use as a template."
                />
              )}
            </CardContent>
          </Card>

          {/* Tender Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>New Tender Details</CardTitle>
              <CardDescription>
                Edit and customize the new tender
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="Tender title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Tender description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              <div className="space-y-2">
                <Label>Requirements</Label>
                <Textarea
                  placeholder="Requirements..."
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="min-h-[120px] font-mono text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label>Deadline</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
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
                  disabled={!isValid}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Draft
                </Button>
                <Button 
                  onClick={handlePublish}
                  disabled={!isValid}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Publish
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
