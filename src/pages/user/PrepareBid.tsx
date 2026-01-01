import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Sparkles, Copy, RefreshCw, FileText } from 'lucide-react';

// Mock AI-generated bid content based on templates
const generateMockBid = (template: string, tenderTitle: string): string => {
  const baseContent = template || `# Proposal for ${tenderTitle}

## Executive Summary
We are pleased to submit our proposal for the ${tenderTitle}. Our organization brings over 15 years of experience in delivering similar projects on time and within budget.

## Technical Approach
Our methodology incorporates industry best practices and innovative solutions:
- Phase 1: Project Planning and Mobilization (2 months)
- Phase 2: Implementation and Execution (8 months)
- Phase 3: Testing and Quality Assurance (2 months)
- Phase 4: Handover and Documentation (1 month)

## Team Qualifications
Our team consists of experienced professionals with relevant certifications and expertise.

## Financial Proposal
We offer competitive pricing with transparent cost breakdowns and flexible payment terms.

## Quality Assurance
We maintain ISO 9001:2015 certification and implement rigorous quality control measures.

## Risk Management
Our comprehensive risk management framework ensures project success.`;

  return baseContent;
};

const promptSuggestions = [
  'Make it more formal and professional',
  'Add more technical details',
  'Emphasize our experience and qualifications',
  'Include sustainability commitments',
  'Add detailed timeline milestones',
];

export default function PrepareBid() {
  const { user } = useAuth();
  const { getActiveTenders, getUserSavedBids } = useData();
  const { toast } = useToast();

  const [selectedTender, setSelectedTender] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [generatedBid, setGeneratedBid] = useState('');
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const activeTenders = getActiveTenders();
  const savedBids = user ? getUserSavedBids(user.id) : [];
  const selectedTenderData = activeTenders.find((t) => t.id === selectedTender);

  const handleGenerate = async () => {
    if (!selectedTender) {
      toast({
        title: 'Select a Tender',
        description: 'Please select a tender to generate a bid for.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 1500)); // Simulate AI generation

    const template = savedBids.find((b) => b.id === selectedTemplate)?.content || '';
    const tender = activeTenders.find((t) => t.id === selectedTender);
    const generated = generateMockBid(template, tender?.title || 'Project');
    
    setGeneratedBid(generated);
    setIsGenerating(false);
    toast({
      title: 'Bid Generated',
      description: 'AI has generated a draft bid based on your inputs.',
    });
  };

  const handleRefine = async () => {
    if (!promptInput.trim() || !generatedBid) return;

    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 1000));

    // Mock refinement - just append a note
    setGeneratedBid((prev) => 
      prev + `\n\n---\n*[Refined based on: "${promptInput}"]*\n\n## Additional Details\nAs per your request, we have enhanced this proposal with additional focus on the specified areas.`
    );
    
    setPromptInput('');
    setIsGenerating(false);
    toast({
      title: 'Bid Refined',
      description: 'Your prompt has been applied to the bid.',
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedBid);
    toast({
      title: 'Copied!',
      description: 'Bid content copied to clipboard.',
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader 
        title="Prepare Bid"
        subtitle="AI-assisted bid preparation"
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Configuration Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="w-5 h-5" />
                Configuration
              </CardTitle>
              <CardDescription>
                Select tender and template to generate a bid
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Target Tender</Label>
                <Select value={selectedTender} onValueChange={setSelectedTender}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a tender" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeTenders.map((tender) => (
                      <SelectItem key={tender.id} value={tender.id}>
                        {tender.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Base Template (Optional)</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No template</SelectItem>
                    {savedBids.map((bid) => (
                      <SelectItem key={bid.id} value={bid.id}>
                        {bid.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full" 
                onClick={handleGenerate}
                disabled={isGenerating || !selectedTender}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Bid
                  </>
                )}
              </Button>

              {selectedTenderData && (
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-1">Tender Info:</p>
                  <p className="text-xs text-muted-foreground">
                    Deadline: {new Date(selectedTenderData.deadline).toLocaleDateString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Generated Bid */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Generated Bid</CardTitle>
                  <CardDescription>
                    Edit and refine the AI-generated content
                  </CardDescription>
                </div>
                {generatedBid && (
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {generatedBid ? (
                <div className="space-y-4">
                  <Textarea
                    value={generatedBid}
                    onChange={(e) => setGeneratedBid(e.target.value)}
                    className="min-h-[400px] font-mono text-sm"
                  />

                  {/* Refinement Section */}
                  <div className="border-t pt-4">
                    <Label className="mb-2 block">Refine with Prompt</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g., Make it more formal..."
                        value={promptInput}
                        onChange={(e) => setPromptInput(e.target.value)}
                      />
                      <Button 
                        onClick={handleRefine}
                        disabled={isGenerating || !promptInput.trim()}
                      >
                        Apply
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {promptSuggestions.map((suggestion) => (
                        <Button
                          key={suggestion}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                          onClick={() => setPromptInput(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={<FileText className="w-8 h-8 text-muted-foreground" />}
                  title="No bid generated yet"
                  description="Select a tender and click 'Generate Bid' to create an AI-assisted proposal."
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
