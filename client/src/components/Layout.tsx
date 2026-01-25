import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <Sidebar />
      <main className="flex-1 relative pb-20 md:pb-0 overflow-y-auto h-screen">
        <div className="max-w-5xl mx-auto p-4 md:p-8 lg:p-12 animate-enter">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
