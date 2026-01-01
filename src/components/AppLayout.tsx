import { Outlet } from 'react-router-dom';
import { AppSidebar } from '@/components/AppSidebar';

export function AppLayout() {
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <AppSidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
