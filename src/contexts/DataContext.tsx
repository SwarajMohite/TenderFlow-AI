import React, { createContext, useContext, useState, useCallback } from 'react';
import { DataState, Tender, Bid, SavedBid } from '@/types';

// Initial demo data
const initialTenders: Tender[] = [
  {
    id: 'tender-001',
    title: 'Highway Construction Project - Phase II',
    description: 'Construction of 50km highway connecting District A to District B including bridges, drainage systems, and toll plazas.',
    requirements: '- Minimum 10 years experience in highway construction\n- ISO 9001:2015 certification required\n- Financial capacity of $50M+\n- Previous government project experience',
    deadline: '2026-02-15',
    status: 'active',
    createdBy: 'admin-001',
    createdAt: '2025-12-20',
  },
  {
    id: 'tender-002',
    title: 'Smart City Infrastructure Development',
    description: 'Implementation of IoT-based smart city solutions including traffic management, waste management, and public safety systems.',
    requirements: '- Experience in smart city projects\n- Partnership with technology providers\n- 24/7 support capability\n- Cybersecurity certifications',
    deadline: '2026-03-01',
    status: 'active',
    createdBy: 'admin-001',
    createdAt: '2025-12-25',
  },
  {
    id: 'tender-003',
    title: 'Public Hospital Equipment Supply',
    description: 'Supply and installation of medical equipment for 5 public hospitals including imaging systems, surgical equipment, and laboratory instruments.',
    requirements: '- FDA/CE approved equipment only\n- 3-year warranty mandatory\n- Training and maintenance support\n- Local service center required',
    deadline: '2026-01-30',
    status: 'active',
    createdBy: 'admin-001',
    createdAt: '2025-12-28',
  },
  {
    id: 'tender-004',
    title: 'Water Treatment Plant Upgrade',
    description: 'Modernization of existing water treatment facility to increase capacity from 100 MLD to 200 MLD.',
    requirements: '- Experience in water treatment projects\n- Environmental clearances\n- Quality testing capabilities',
    deadline: '2025-12-15',
    status: 'closed',
    createdBy: 'admin-001',
    createdAt: '2025-11-01',
    approvedBidId: 'bid-legacy-001',
  },
];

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

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [tenders, setTenders] = useState<Tender[]>(initialTenders);
  const [bids, setBids] = useState<Bid[]>(initialBids);
  const [savedBids, setSavedBids] = useState<SavedBid[]>(initialSavedBids);

  // Tender operations
  const createTender = useCallback((tender: Omit<Tender, 'id' | 'createdAt'>) => {
    const newTender: Tender = {
      ...tender,
      id: generateId('tender'),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setTenders((prev) => [...prev, newTender]);
    return newTender;
  }, []);

  const updateTender = useCallback((id: string, updates: Partial<Tender>) => {
    setTenders((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  }, []);

  const publishTender = useCallback((id: string) => {
    setTenders((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'active' } : t))
    );
  }, []);

  const closeTender = useCallback((id: string) => {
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

  return (
    <DataContext.Provider
      value={{
        tenders,
        bids,
        savedBids,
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
        getTenderById,
        getBidById,
        getBidsByTender,
        getBidsByUser,
        getActiveTenders,
        getUserSavedBids,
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
