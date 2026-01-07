import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { TenderChatbot } from "@/components/bidder/TenderChatbot";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertTriangle,
  ClipboardList,
  ShieldCheck,
  ShieldAlert,
  FileText,
} from "lucide-react";

const RISK_HIGHLIGHTS = [
  "Tight submission timeline requires accelerated mobilization",
  "Mandatory ISO and safety certifications must be current",
  "Financial guarantees exceeding $10M need pre-approval",
];

const COMPLIANCE_ITEMS = [
  {
    id: "scopeAcknowledged",
    label: "I have reviewed the complete scope and deliverables",
  },
  {
    id: "eligibilityConfirmed",
    label: "Our organization meets the eligibility and certification criteria",
  },
  {
    id: "budgetReviewed",
    label: "Financial and bonding requirements have been internally validated",
  },
  {
    id: "risksConsidered",
    label: "Key execution risks have been reviewed with internal teams",
  },
];

export default function TenderAnalysis() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { getTenderById } = useData();

  const tender = id ? getTenderById(id) : undefined;
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => {
    const initialState: Record<string, boolean> = {};
    COMPLIANCE_ITEMS.forEach((item) => {
      initialState[item.id] = false;
    });
    return initialState;
  });

  const allAcknowledged = useMemo(
    () => COMPLIANCE_ITEMS.every((item) => checklist[item.id]),
    [checklist]
  );

  const handleToggle = (itemId: string) => {
    setChecklist((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleProceed = () => {
    if (!tender) return;
    navigate(`/tenders/${tender.id}/proposal-draft`);
  };

  if (!tender) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <AppHeader title="Tender Analysis" subtitle="AI-assisted summary" />
        <div className="flex-1 flex items-center justify-center p-6">
          <EmptyState
            icon={<FileText className="w-8 h-8 text-muted-foreground" />}
            title="Tender not found"
            description="The requested tender is unavailable or has been removed."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader
        title="AI Tender Analysis"
        subtitle={`${tender.title} • Private to ${user?.name || "you"}`}
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              Tender Summary (Assistive)
            </CardTitle>
            <CardDescription>
              Generated insight for internal understanding only
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <div className="flex flex-wrap gap-3 text-xs uppercase tracking-wide text-muted-foreground">
              <Badge variant="outline">
                Deadline: {new Date(tender.deadline).toLocaleDateString()}
              </Badge>
              <StatusBadge status={tender.status} className="text-xs" />
            </div>
            <p className="text-foreground">
              {tender.description}
            </p>
            <p>
              AI Insight Placeholder: This tender demands coordinated civil, electrical, and
              compliance capabilities. Focus on mobilization logistics, stakeholder reporting,
              and maintaining transparent documentation across all phases.
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Risk Highlights
              </CardTitle>
              <CardDescription>Cautionary points identified for review</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                {RISK_HIGHLIGHTS.map((risk) => (
                  <li key={risk} className="flex items-start gap-3">
                    <ShieldAlert className="w-4 h-4 mt-1 text-amber-500" />
                    <span className="text-muted-foreground">{risk}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5" />
                Private Compliance Checklist
              </CardTitle>
              <CardDescription>
                Keep this acknowledgment internal. Not shared with authorities.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {COMPLIANCE_ITEMS.map((item) => (
                <label key={item.id} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Checkbox
                    checked={checklist[item.id]}
                    onCheckedChange={() => handleToggle(item.id)}
                    className="mt-1"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Legal Disclaimer</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This AI analysis is for bidder’s internal understanding only. Final responsibility lies
              with the bidder. No automated decisions are made, and insights remain private to your
              organization.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="w-4 h-4" />
            Acknowledge all checklist items to ensure audit-ready record keeping.
          </div>
          <Button onClick={handleProceed} disabled={!allAcknowledged}>
            Proceed to Proposal Draft
          </Button>
        </div>

        <TenderChatbot tenderId={tender.id} tenderTitle={tender.title} />
      </div>
    </div>
  );
}
