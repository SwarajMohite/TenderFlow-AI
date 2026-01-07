import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  GuidancePayload,
  analyzeTenderSection,
  askTenderQuestion,
} from "@/services/aiService";
import { fetchTenderSections } from "@/services/tenderService";
import { useAuth } from "@/contexts/AuthContext";
import { Sparkles, MessageSquare, ShieldCheck } from "lucide-react";

interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text?: string;
  response?: GuidancePayload;
  blocked?: boolean;
  disclaimer?: string;
  timestamp: string;
}

interface TenderChatbotProps {
  tenderId: string;
  tenderTitle: string;
}

export function TenderChatbot({ tenderId, tenderTitle }: TenderChatbotProps) {
  const { user } = useAuth();
  const bidderId = user?.id ?? "anonymous";
  const [sections, setSections] = useState<string[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [analysisResult, setAnalysisResult] = useState<GuidancePayload | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [question, setQuestion] = useState<string>("");
  const [chatEntries, setChatEntries] = useState<ChatEntry[]>([]);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    setSections([]);
    setSelectedSection("");
    setSectionsLoading(true);
    setError(null);

    fetchTenderSections(tenderId)
      .then((data) => {
        if (!isActive) return;
        setSections(data);
        setSelectedSection((prev) => (data.includes(prev) ? prev : data[0] || ""));
      })
      .catch(() => {
        if (!isActive) return;
        setError("Unable to load tender sections. Please try again later.");
      })
      .finally(() => {
        if (isActive) {
          setSectionsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [tenderId]);

  useEffect(() => {
    setChatEntries([]);
    setAnalysisResult(null);
  }, [selectedSection]);

  const sectionLabel = useMemo(() => selectedSection || "", [selectedSection]);

  const handleAnalyze = async () => {
    if (!selectedSection) return;
    setAnalysisLoading(true);
    setError(null);
    try {
      const result = await analyzeTenderSection(tenderId, selectedSection, bidderId);
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to analyze section");
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleAsk = (event: React.FormEvent) => {
    event.preventDefault();
    if (!question.trim() || !selectedSection) return;

    const trimmedQuestion = question.trim();
    const timestamp = new Date().toLocaleTimeString();
    const userEntry: ChatEntry = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmedQuestion,
      timestamp,
    };

    setQuestionLoading(true);
    setError(null);
    setChatEntries((prev) => [...prev, userEntry]);

    askTenderQuestion(tenderId, selectedSection, trimmedQuestion, bidderId)
      .then((result) => {
        if ("blocked" in result && result.blocked) {
          const guardrailEntry: ChatEntry = {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            text: result.message,
            blocked: true,
            disclaimer: result.disclaimer,
            timestamp: new Date().toLocaleTimeString(),
          };
          setChatEntries((prev) => [...prev, guardrailEntry]);
          return;
        }

        const assistantEntry: ChatEntry = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          response: result,
          timestamp: new Date().toLocaleTimeString(),
        };
        setChatEntries((prev) => [...prev, assistantEntry]);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Unable to process question");
      })
      .finally(() => {
        setQuestion("");
        setQuestionLoading(false);
      });
  };

  return (
    <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            AI Tender Assistant
          </CardTitle>
          <CardDescription>
            This AI assistant helps you understand the selected tender section. It does not provide bidding advice or decisions.
          </CardDescription>
        </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Section-based analysis
          </p>
          <div className="flex items-start gap-2 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-primary mt-0.5" />
            <div>
              <p className="font-semibold text-foreground text-sm">
                Scoped to {tenderTitle}
              </p>
              <p>
                Insights are generated strictly from the selected section of this tender. Switch sections to change the analysis context.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
              <Select
                value={selectedSection}
                onValueChange={setSelectedSection}
                disabled={sectionsLoading || sections.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={sectionsLoading ? "Loading sections..." : "Choose a section"} />
                </SelectTrigger>
                <SelectContent>
                  {sections.map((section) => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAnalyze} className="w-full" disabled={!selectedSection || analysisLoading}>
                {analysisLoading ? "Analyzing..." : "Analyze Section"}
              </Button>
            </div>
            <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground space-y-3 min-h-[120px]">
              {analysisResult ? (
                <>
                  <div>
                    <p className="font-medium text-foreground">{sectionLabel}</p>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Explanation</p>
                    <p className="text-foreground">{analysisResult.explanation}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Guidance</p>
                    <p className="text-foreground">{analysisResult.guidance}</p>
                  </div>
                  {analysisResult.risks.length > 0 && (
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Risks</p>
                      <ul className="list-disc pl-5 space-y-1 text-foreground">
                        {analysisResult.risks.map((risk) => (
                          <li key={risk}>{risk}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {analysisResult.hints && analysisResult.hints.length > 0 && (
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Helpful Hints</p>
                      <ul className="list-disc pl-5 space-y-1 text-foreground">
                        {analysisResult.hints.map((hint) => (
                          <li key={hint}>{hint}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {analysisResult.disclaimer && (
                    <p className="text-xs italic text-muted-foreground">{analysisResult.disclaimer}</p>
                  )}
                </>
              ) : (
                <p>Select a section and run analysis to see insights.</p>
              )}
            </div>
            {error && (
              <p className="text-xs text-destructive">{error}</p>
            )}
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <MessageSquare className="w-4 h-4" />
            Prompt-based Questions
          </div>
          <ScrollArea className="h-56 rounded-lg border bg-muted/20 p-3">
            {chatEntries.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                Start by asking a question about the tender. Responses remain private to you.
              </div>
            ) : (
              <div className="space-y-3">
                {chatEntries.map((entry) => (
                  <div key={entry.id} className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant={entry.role === "user" ? "outline" : "secondary"}>
                        {entry.role === "user" ? "You" : "Assistant"}
                      </Badge>
                      <span>{entry.timestamp}</span>
                    </div>
                    {entry.response ? (
                      <div className="text-sm text-foreground bg-background/80 p-3 rounded-md border space-y-2">
                        {entry.response.confused && (
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                            Guidance Boosted
                          </Badge>
                        )}
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Explanation</p>
                          <p>{entry.response.explanation}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Guidance</p>
                          <p>{entry.response.guidance}</p>
                        </div>
                        {entry.response.risks.length > 0 && (
                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">Risks</p>
                            <ul className="list-disc pl-5 space-y-1">
                              {entry.response.risks.map((risk) => (
                                <li key={risk}>{risk}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {entry.response.hints && entry.response.hints.length > 0 && (
                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">Helpful Hints</p>
                            <ul className="list-disc pl-5 space-y-1">
                              {entry.response.hints.map((hint) => (
                                <li key={hint}>{hint}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {entry.response.disclaimer && (
                          <p className="text-xs italic text-muted-foreground">{entry.response.disclaimer}</p>
                        )}
                      </div>
                    ) : (
                      <p
                        className={`text-sm bg-background/80 p-2 rounded-md border ${
                          entry.blocked ? "text-destructive border-destructive/40" : "text-foreground"
                        }`}
                      >
                        {entry.text}
                        {entry.blocked && entry.disclaimer && (
                          <span className="block text-[11px] italic text-muted-foreground mt-1">
                            {entry.disclaimer}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          <form onSubmit={handleAsk} className="flex flex-col gap-2">
            <Input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={selectedSection ? `Ask about ${selectedSection}...` : "Select a section first"}
              disabled={!selectedSection || questionLoading}
            />
            <Button type="submit" variant="outline" disabled={!selectedSection || questionLoading}>
              {questionLoading ? "Sending..." : "Ask Question"}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
