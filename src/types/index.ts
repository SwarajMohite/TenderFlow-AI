// Core types for TenderFlow

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  name: string;
}

export type TenderStatus = 'draft' | 'active' | 'closed' | 'approved';

export interface Tender {
  id: string;
  title: string;
  description: string;
  requirements: string;
  deadline: string;
  status: TenderStatus;
  createdBy: string;
  createdAt: string;
  approvedBidId?: string;
}

export type BidStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

export interface Bid {
  id: string;
  tenderId: string;
  userId: string;
  content: string;
  status: BidStatus;
  score?: number;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedBid {
  id: string;
  userId: string;
  name: string;
  content: string;
  createdAt: string;
}

export interface UploadedTenderDocument {
  id: string;
  userId: string;
  tenderName: string;
  description: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

export interface DataState {
  tenders: Tender[];
  bids: Bid[];
  savedBids: SavedBid[];
  uploadedDocuments: UploadedTenderDocument[];
  
  // Tender operations
  createTender: (tender: Omit<Tender, 'id' | 'createdAt'>) => Promise<Tender>;
  updateTender: (id: string, updates: Partial<Tender>) => Promise<void>;
  publishTender: (id: string) => Promise<void>;
  closeTender: (id: string) => Promise<void>;
  
  // Bid operations
  createBid: (bid: Omit<Bid, 'id' | 'createdAt' | 'updatedAt'>) => Bid;
  updateBid: (id: string, updates: Partial<Bid>) => void;
  submitBid: (id: string) => void;
  approveBid: (bidId: string, tenderId: string) => void;
  rejectBid: (bidId: string, remarks: string) => void;
  
  // Saved bid operations
  saveBidTemplate: (savedBid: Omit<SavedBid, 'id' | 'createdAt'>) => SavedBid;
  deleteSavedBid: (id: string) => void;
  uploadTenderDocument: (
    document: Omit<UploadedTenderDocument, 'id' | 'uploadedAt'>
  ) => UploadedTenderDocument;
  deleteUploadedDocument: (id: string) => void;
  
  // Getters
  getTenderById: (id: string) => Tender | undefined;
  getBidById: (id: string) => Bid | undefined;
  getBidsByTender: (tenderId: string) => Bid[];
  getBidsByUser: (userId: string) => Bid[];
  getActiveTenders: () => Tender[];
  getUserSavedBids: (userId: string) => SavedBid[];
  getUploadedDocumentsByUser: (userId: string) => UploadedTenderDocument[];
}
