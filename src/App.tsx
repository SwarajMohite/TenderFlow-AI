import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/AppLayout";

// Pages
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// User Pages
import UserDashboard from "./pages/user/Dashboard";
import ViewTenders from "./pages/user/ViewTenders";
import TenderDetails from "./pages/user/TenderDetails";
import SavedBids from "./pages/user/SavedBids";
import PrepareBid from "./pages/user/PrepareBid";
import CompareBids from "./pages/user/CompareBids";
import MyBids from "./pages/user/MyBids";
import TenderAnalysis from "./pages/bidder/TenderAnalysis";
import ProposalDraft from "./pages/bidder/ProposalDraft";
import UploadTenderUser from "./pages/user/UploadTender";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import UploadTender from "./pages/admin/UploadTender";
import AdminViewTenders from "./pages/admin/ViewTenders";
import CreateFromPrevious from "./pages/admin/CreateFromPrevious";
import UsersBids from "./pages/admin/UsersBids";
import CompareAndApprove from "./pages/admin/CompareAndApprove";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <DataProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />

              {/* User Routes */}
              <Route
                element={
                  <ProtectedRoute requiredRole="user">
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/tenders" element={<ViewTenders />} />
                <Route path="/tenders/:id" element={<TenderDetails />} />
                <Route path="/tenders/:id/analysis" element={<TenderAnalysis />} />
                <Route path="/tenders/:id/proposal-draft" element={<ProposalDraft />} />
                <Route path="/saved-bids" element={<SavedBids />} />
                <Route path="/prepare-bid" element={<PrepareBid />} />
                <Route path="/compare-bids" element={<CompareBids />} />
                <Route path="/my-bids" element={<MyBids />} />
                <Route path="/upload-tender" element={<UploadTenderUser />} />
              </Route>

              {/* Admin Routes */}
              <Route
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/upload-tender" element={<UploadTender />} />
                <Route path="/admin/tenders" element={<AdminViewTenders />} />
                <Route path="/admin/create-from-previous" element={<CreateFromPrevious />} />
                <Route path="/admin/users-bids" element={<UsersBids />} />
                <Route path="/admin/compare" element={<CompareAndApprove />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </DataProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
