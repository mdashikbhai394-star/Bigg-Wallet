import { Link, useLocation } from "wouter";
import { LayoutDashboard, PlusCircle, Wallet, History, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Home", icon: LayoutDashboard },
    { href: "/add", label: "Add", icon: PlusCircle },
    { href: "/collector", label: "Collect", icon: Wallet },
    { href: "/history", label: "History", icon: History },
  ];

  return (
    <>
      <header className="md:hidden fixed top-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-b border-border z-50 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md shadow-primary/30">
            <TrendingUp className="w-4 h-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-bold font-display bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Bigg Wallet
          </h1>
        </div>
      </header>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border z-50 md:hidden pb-safe">
        <div className="flex justify-around items-center h-16">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href;
            
            return (
              <Link key={link.href} href={link.href} className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )} data-testid={`nav-mobile-${link.label.toLowerCase()}`}>
                <Icon className={cn("w-6 h-6", isActive && "fill-current/20")} />
                <span className="text-[10px] font-medium">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
