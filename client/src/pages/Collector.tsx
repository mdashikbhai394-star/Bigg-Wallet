import { Layout } from "@/components/Layout";
import { TransactionForm } from "@/components/TransactionForm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, TrendingUp } from "lucide-react";
import { useTransactions } from "@/hooks/use-transactions";
import { formatINR } from "@/lib/currency";
import { startOfWeek, endOfWeek, isWithinInterval } from "date-fns";

export default function Collector() {
  const { data: transactions } = useTransactions();
  
  const totalCollections = transactions?.filter(t => t.isCollection)
    .reduce((acc, t) => acc + t.amount, 0) || 0;

  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const weeklyCollections = transactions?.filter(t => {
    const date = new Date(t.date);
    return t.isCollection && isWithinInterval(date, { start: weekStart, end: weekEnd });
  }).reduce((acc, t) => acc + t.amount, 0) || 0;

  const todayCollections = transactions?.filter(t => {
    const date = new Date(t.date);
    const today = new Date();
    return t.isCollection && 
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }).reduce((acc, t) => acc + t.amount, 0) || 0;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 flex items-center gap-4">
          <div className="p-3 bg-accent/10 rounded-xl">
            <Wallet className="w-8 h-8 text-accent" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-3xl font-bold font-display text-foreground">Daily Collector</h1>
              <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20">Quick Add</Badge>
            </div>
            <p className="text-muted-foreground mt-1">Fast track for daily collections.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="border-border/50" data-testid="card-today-collection">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Today</p>
              <p className="text-xl font-bold text-foreground" data-testid="text-today-collection">{formatINR(todayCollections)}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50" data-testid="card-week-collection">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">This Week</p>
              <p className="text-xl font-bold text-foreground" data-testid="text-week-collection">{formatINR(weeklyCollections)}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-primary/5" data-testid="card-total-collection">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-primary" />
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
              <p className="text-xl font-bold text-primary" data-testid="text-total-collection">{formatINR(totalCollections)}</p>
            </CardContent>
          </Card>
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
