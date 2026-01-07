import { AppHeader } from "@/components/AppHeader";

export default function ProposalDraft() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader title="Proposal Draft" subtitle="Tender proposal content" />
      <div className="flex-1 flex items-center justify-center p-6">
        <p className="text-lg font-semibold text-foreground">Proposal content</p>
      </div>
    </div>
  );
}
