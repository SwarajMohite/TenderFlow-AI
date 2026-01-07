import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { DataState, Tender, Bid, SavedBid, UploadedTenderDocument, TenderStatus } from '@/types';
import {
  createTender as apiCreateTender,
  extractTenderSections as apiExtractTenderSections,
  fetchTenders as apiFetchTenders,
  updateTenderMeta as apiUpdateTenderMeta,
  TenderMetaResponse,
  TenderSummaryResponse,
} from '@/services/tenderService';

const initialBids: Bid[] = [
  {
    id: 'bid-001',
    tenderId: 'tender-001',
    userId: 'user-001',
    content: '# Technical Proposal\n\n## Company Overview\nWe are a leading construction firm with 15 years of experience...\n\n## Proposed Approach\nOur methodology includes advanced project management techniques...\n\n## Timeline\n- Phase 1: Site preparation (3 months)\n- Phase 2: Foundation work (6 months)\n- Phase 3: Construction (12 months)\n\n## Budget: $45,000,000',
    status: 'submitted',
    score: 85,
    createdAt: '2025-12-22',
    updatedAt: '2025-12-28',
  },
  {
    id: 'bid-002',
    tenderId: 'tender-002',
    userId: 'user-001',
    content: '# Smart City Solution Proposal\n\n## Executive Summary\nOur integrated smart city platform...\n\n## Technology Stack\n- IoT sensors and gateways\n- Cloud-based analytics platform\n- Mobile applications for citizens\n\n## Budget: $12,000,000',
    status: 'draft',
    createdAt: '2025-12-26',
    updatedAt: '2025-12-30',
  },
];

const initialSavedBids: SavedBid[] = [
  {
    id: 'saved-001',
    userId: 'user-001',
    name: 'Infrastructure Project Template',
    content: '# [Project Name] Proposal\n\n## 1. Executive Summary\n[Brief overview of our proposal]\n\n## 2. Company Profile\n[Company background and qualifications]\n\n## 3. Technical Approach\n[Detailed methodology]\n\n## 4. Project Timeline\n[Milestone schedule]\n\n## 5. Financial Proposal\n[Budget breakdown]\n\n## 6. Quality Assurance\n[QA/QC procedures]\n\n## 7. Risk Management\n[Risk mitigation strategies]',
    createdAt: '2025-12-01',
  },
];

const DataContext = createContext<DataState | undefined>(undefined);

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function mapSummaryToTender(summary: TenderSummaryResponse): Tender {
  return {
    id: summary.tenderId,
    title: summary.title,
    description: summary.description,
    requirements: summary.requirements ?? '',
    deadline: summary.deadline ?? '',
    status: (summary.status as TenderStatus) || 'draft',
    createdBy: summary.createdBy ?? 'system',
    createdAt: summary.createdAt,
    approvedBidId: undefined,
  };
}

function mapMetaToTender(response: TenderMetaResponse): Tender {
  return {
    id: response.tenderId,
    title: response.meta.title,
    description: response.meta.description,
    requirements: response.meta.requirements ?? '',
    deadline: response.meta.deadline ?? '',
    status: (response.meta.status as TenderStatus) || 'draft',
    createdBy: response.meta.createdBy ?? 'system',
    createdAt: response.meta.createdAt,
    approvedBidId: undefined,
  };
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [bids, setBids] = useState<Bid[]>(initialBids);
  const [savedBids, setSavedBids] = useState<SavedBid[]>(initialSavedBids);
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedTenderDocument[]>([]);

  const syncTendersFromApi = useCallback(async () => {
    try {
      const summaries = await apiFetchTenders();
      setTenders(summaries.map(mapSummaryToTender));
    } catch (error) {
      console.error('Failed to load tenders', error);
    }
  }, []);

  useEffect(() => {
    syncTendersFromApi();
  }, [syncTendersFromApi]);

  // Tender operations
  const createTender = useCallback(
    async (tender: Omit<Tender, 'id' | 'createdAt'>) => {
      const tenderId = generateId('tender');
      const payload = {
        tenderId,
        title: tender.title,
        description: tender.description,
        requirements: tender.requirements,
        deadline: tender.deadline,
        status: tender.status,
        createdBy: tender.createdBy,
        fullText: [tender.description, '', tender.requirements].join('\n').trim(),
      };

      const response = await apiCreateTender(payload);
      try {
        await apiExtractTenderSections(tenderId);
      } catch (error) {
        console.error('Section extraction failed', error);
      }
      const normalized = mapMetaToTender(response);
      setTenders((prev) => [...prev, normalized]);
      return normalized;
    },
    []
  );

  const updateTender = useCallback(async (id: string, updates: Partial<Tender>) => {
    await apiUpdateTenderMeta(id, {
      title: updates.title,
      description: updates.description,
      requirements: updates.requirements,
      deadline: updates.deadline,
      status: updates.status,
    });
    setTenders((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  }, []);

  const publishTender = useCallback(async (id: string) => {
    await apiUpdateTenderMeta(id, { status: 'active' });
    setTenders((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'active' } : t))
    );
  }, []);

  const closeTender = useCallback(async (id: string) => {
    await apiUpdateTenderMeta(id, { status: 'closed' });
    setTenders((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'closed' } : t))
    );
  }, []);

  // Bid operations
  const createBid = useCallback((bid: Omit<Bid, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString().split('T')[0];
    const newBid: Bid = {
      ...bid,
      id: generateId('bid'),
      createdAt: now,
      updatedAt: now,
    };
    setBids((prev) => [...prev, newBid]);
    return newBid;
  }, []);

  const updateBid = useCallback((id: string, updates: Partial<Bid>) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, ...updates, updatedAt: new Date().toISOString().split('T')[0] }
          : b
      )
    );
  }, []);

  const submitBid = useCallback((id: string) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: 'submitted', updatedAt: new Date().toISOString().split('T')[0] }
          : b
      )
    );
  }, []);

  const approveBid = useCallback((bidId: string, tenderId: string) => {
    // Approve the selected bid
    setBids((prev) =>
      prev.map((b) => {
        if (b.id === bidId) {
          return { ...b, status: 'approved', updatedAt: new Date().toISOString().split('T')[0] };
        }
        // Reject other bids for the same tender
        if (b.tenderId === tenderId && b.status === 'submitted') {
          return { ...b, status: 'rejected', remarks: 'Another bid was selected', updatedAt: new Date().toISOString().split('T')[0] };
        }
        return b;
      })
    );
    // Update tender status
    setTenders((prev) =>
      prev.map((t) =>
        t.id === tenderId ? { ...t, status: 'approved', approvedBidId: bidId } : t
      )
    );
  }, []);

  const rejectBid = useCallback((bidId: string, remarks: string) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === bidId
          ? { ...b, status: 'rejected', remarks, updatedAt: new Date().toISOString().split('T')[0] }
          : b
      )
    );
  }, []);

  // Saved bid operations
  const saveBidTemplate = useCallback((savedBid: Omit<SavedBid, 'id' | 'createdAt'>) => {
    const newSavedBid: SavedBid = {
      ...savedBid,
      id: generateId('saved'),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setSavedBids((prev) => [...prev, newSavedBid]);
    return newSavedBid;
  }, []);

  const deleteSavedBid = useCallback((id: string) => {
    setSavedBids((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Document uploads
  const uploadTenderDocument = useCallback(
    (document: Omit<UploadedTenderDocument, 'id' | 'uploadedAt'>) => {
      const newDocument: UploadedTenderDocument = {
        ...document,
        id: generateId('upload'),
        uploadedAt: new Date().toISOString(),
      };
      setUploadedDocuments((prev) => [newDocument, ...prev]);
      return newDocument;
    },
    []
  );

  const deleteUploadedDocument = useCallback((id: string) => {
    setUploadedDocuments((prev) => prev.filter((doc) => doc.id !== id));
  }, []);

  // Getters
  const getTenderById = useCallback(
    (id: string) => tenders.find((t) => t.id === id),
    [tenders]
  );

  const getBidById = useCallback(
    (id: string) => bids.find((b) => b.id === id),
    [bids]
  );

  const getBidsByTender = useCallback(
    (tenderId: string) => bids.filter((b) => b.tenderId === tenderId),
    [bids]
  );

  const getBidsByUser = useCallback(
    (userId: string) => bids.filter((b) => b.userId === userId),
    [bids]
  );

  const getActiveTenders = useCallback(
    () => tenders.filter((t) => t.status === 'active'),
    [tenders]
  );

  const getUserSavedBids = useCallback(
    (userId: string) => savedBids.filter((b) => b.userId === userId),
    [savedBids]
  );

  const getUploadedDocumentsByUser = useCallback(
    (userId: string) => uploadedDocuments.filter((doc) => doc.userId === userId),
    [uploadedDocuments]
  );

  return (
    <DataContext.Provider
      value={{
        tenders,
        bids,
        savedBids,
        uploadedDocuments,
        createTender,
        updateTender,
        publishTender,
        closeTender,
        createBid,
        updateBid,
        submitBid,
        approveBid,
        rejectBid,
        saveBidTemplate,
        deleteSavedBid,
        uploadTenderDocument,
        deleteUploadedDocument,
        getTenderById,
        getBidById,
        getBidsByTender,
        getBidsByUser,
        getActiveTenders,
        getUserSavedBids,
        getUploadedDocumentsByUser,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
