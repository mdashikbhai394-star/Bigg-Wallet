import { Layout } from "@/components/Layout";
import { TransactionForm } from "@/components/TransactionForm";
import { Badge } from "@/components/ui/badge";
import { Wallet } from "lucide-react";

export default function Collector() {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 flex items-center gap-4">
          <div className="p-3 bg-accent/10 rounded-xl">
            <Wallet className="w-8 h-8 text-accent" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold font-display text-foreground">Daily Collector</h1>
              <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20">Quick Add</Badge>
            </div>
            <p className="text-muted-foreground mt-1">Fast track for daily collections.</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-accent/5 via-background to-background p-1 rounded-2xl border border-accent/10 shadow-2xl shadow-accent/5">
          <TransactionForm 
            type="income" 
            isCollection={true} 
            defaultReason="Daily Collection"
            title="Record Collection"
            description="Enter today's collection details."
          />
        </div>
      </div>
    </Layout>
  );
}
