import { Layout } from "@/components/Layout";
import { useTransactions } from "@/hooks/use-transactions";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, Loader2, Calendar, PiggyBank } from "lucide-react";
import { format, startOfWeek, startOfMonth, isWithinInterval, endOfWeek, endOfMonth } from "date-fns";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { formatINR, formatFriendlyDate } from "@/lib/currency";

export default function Dashboard() {
  const { data: transactions, isLoading } = useTransactions();

  const totalBalance = transactions?.reduce((acc, t) => {
    return t.type === 'income' ? acc + t.amount : acc - Math.abs(t.amount);
  }, 0) || 0;

  const totalIncome = transactions?.filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0) || 0;

  const totalExpense = transactions?.filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + Math.abs(t.amount), 0) || 0;

  const totalCollections = transactions?.filter(t => t.isCollection)
    .reduce((acc, t) => acc + t.amount, 0) || 0;

  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const weeklyIncome = transactions?.filter(t => {
    const date = new Date(t.date);
    return t.type === 'income' && isWithinInterval(date, { start: weekStart, end: weekEnd });
  }).reduce((acc, t) => acc + t.amount, 0) || 0;

  const monthlyIncome = transactions?.filter(t => {
    const date = new Date(t.date);
    return t.type === 'income' && isWithinInterval(date, { start: monthStart, end: monthEnd });
  }).reduce((acc, t) => acc + t.amount, 0) || 0;

  const chartData = transactions?.reduce((acc: any[], t) => {
    const date = format(new Date(t.date), 'MMM dd');
    const existing = acc.find(item => item.date === date);
    const amount = t.amount / 100;
    
    if (existing) {
      if (t.type === 'income') existing.income += amount;
      else existing.expense += Math.abs(amount);
    } else {
      acc.push({
        date,
        income: t.type === 'income' ? amount : 0,
        expense: t.type === 'expense' ? Math.abs(amount) : 0
      });
    }
    return acc;
  }, []).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-7);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-display text-foreground">Bigg Wallet</h1>
        <p className="text-muted-foreground mt-2">Your daily money & utility app</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-primary text-primary-foreground border-none shadow-xl shadow-primary/25" data-testid="card-total-balance">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-white/10 rounded-lg">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium bg-white/10 px-2 py-1 rounded-full text-white/90">Total Balance</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold tracking-tight" data-testid="text-balance">
                  {formatINR(totalBalance)}
                </h3>
                <p className="text-sm text-white/70">Available funds</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all" data-testid="card-income">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-green-100 text-green-600 rounded-lg dark:bg-green-900/30 dark:text-green-400">
                  <ArrowUpRight className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">Income</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground" data-testid="text-income">
                  {formatINR(totalIncome)}
                </h3>
                <p className="text-sm text-muted-foreground">Total earnings</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all" data-testid="card-expense">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-red-100 text-red-600 rounded-lg dark:bg-red-900/30 dark:text-red-400">
                  <ArrowDownRight className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">Expenses</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground" data-testid="text-expense">
                  {formatINR(totalExpense)}
                </h3>
                <p className="text-sm text-muted-foreground">Total spending</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all" data-testid="card-collections">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg dark:bg-purple-900/30 dark:text-purple-400">
                  <PiggyBank className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">Collections</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground" data-testid="text-collections">
                  {formatINR(totalCollections)}
                </h3>
                <p className="text-sm text-muted-foreground">Daily collections</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="border-border/50 shadow-sm" data-testid="card-weekly">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">This Week</h3>
              </div>
              <p className="text-2xl font-bold text-primary" data-testid="text-weekly">{formatINR(weeklyIncome)}</p>
              <p className="text-sm text-muted-foreground">Income this week</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className="border-border/50 shadow-sm" data-testid="card-monthly">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">This Month</h3>
              </div>
              <p className="text-2xl font-bold text-primary" data-testid="text-monthly">{formatINR(monthlyIncome)}</p>
              <p className="text-sm text-muted-foreground">Income this month</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <Card className="h-[350px] border-border/50 shadow-sm">
              <CardContent className="p-6 h-full">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Activity Overview
                  </h3>
                </div>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                      tickFormatter={(value) => `₹${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                      formatter={(value: number) => [`₹${value.toFixed(2)}`, '']}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="income" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorIncome)" 
                      name="Income"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="lg:col-span-1">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <Card className="h-[350px] border-border/50 shadow-sm flex flex-col">
              <CardContent className="p-6 flex-1 overflow-hidden flex flex-col">
                <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
                <div className="space-y-3 overflow-y-auto pr-2 flex-1">
                  {transactions?.slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors" data-testid={`transaction-item-${t.id}`}>
                      <div className="flex flex-col min-w-0 flex-1 mr-2">
                        <span className="font-medium text-sm truncate">{t.name}</span>
                        <span className="text-xs text-muted-foreground truncate">{t.reason}</span>
                        <span className="text-xs text-muted-foreground">{formatFriendlyDate(t.date)}</span>
                      </div>
                      <div className={`font-mono font-medium text-sm whitespace-nowrap ${
                        t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}>
                        {t.type === 'income' ? '+' : '-'}{formatINR(Math.abs(t.amount))}
                      </div>
                    </div>
                  ))}
                  {(!transactions || transactions.length === 0) && (
                    <div className="text-center text-muted-foreground text-sm py-10">
                      No transactions yet.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
