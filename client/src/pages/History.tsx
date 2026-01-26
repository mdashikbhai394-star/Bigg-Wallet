import { Layout } from "@/components/Layout";
import { useTransactions, useDeleteTransaction } from "@/hooks/use-transactions";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Trash2, ArrowUpCircle, ArrowDownCircle, AlertCircle, Calendar, Filter } from "lucide-react";
import { useState, useMemo } from "react";
import { formatINR, formatFriendlyDate, getMonthYear } from "@/lib/currency";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function History() {
  const { data: transactions, isLoading } = useTransactions();
  const { mutate: deleteTransaction } = useDeleteTransaction();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("all");

  const availableMonths = useMemo(() => {
    if (!transactions) return [];
    const months = new Set<string>();
    transactions.forEach(t => {
      months.add(getMonthYear(t.date));
    });
    return Array.from(months).sort((a, b) => {
      const dateA = new Date(a);
      const dateB = new Date(b);
      return dateB.getTime() - dateA.getTime();
    });
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (!transactions) return [];
    
    return transactions.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.reason.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesMonth = selectedMonth === "all" || getMonthYear(t.date) === selectedMonth;
      
      return matchesSearch && matchesMonth;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, selectedMonth]);

  const monthlyTotal = useMemo(() => {
    return filteredTransactions.reduce((acc, t) => {
      if (t.type === 'income') return acc + t.amount;
      return acc - Math.abs(t.amount);
    }, 0);
  }, [filteredTransactions]);

  const monthlyIncome = filteredTransactions.filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  
  const monthlyExpense = filteredTransactions.filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground">Transaction History</h1>
          <p className="text-muted-foreground mt-1">View and manage all past records.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="border-border/50 bg-green-50 dark:bg-green-950/20" data-testid="card-month-income">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">
              {selectedMonth === "all" ? "Total Income" : `Income (${selectedMonth})`}
            </p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400" data-testid="text-month-income">
              +{formatINR(monthlyIncome)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-red-50 dark:bg-red-950/20" data-testid="card-month-expense">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">
              {selectedMonth === "all" ? "Total Expenses" : `Expenses (${selectedMonth})`}
            </p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400" data-testid="text-month-expense">
              -{formatINR(monthlyExpense)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-primary/5" data-testid="card-month-net">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">
              {selectedMonth === "all" ? "Net Balance" : `Net (${selectedMonth})`}
            </p>
            <p className={`text-xl font-bold ${monthlyTotal >= 0 ? 'text-primary' : 'text-red-600 dark:text-red-400'}`} data-testid="text-month-net">
              {formatINR(monthlyTotal)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or reason..." 
            className="pl-9 h-11 bg-background border-border shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <div className="w-full sm:w-56">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="h-11" data-testid="select-month">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Filter by month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Months</SelectItem>
              {availableMonths.map(month => (
                <SelectItem key={month} value={month}>{month}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[50px]"></TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Reason</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                      Loading records...
                    </TableCell>
                  </TableRow>
                ) : filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-64 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="p-4 bg-muted rounded-full">
                          <AlertCircle className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground font-medium">
                          {selectedMonth !== "all" 
                            ? `No expenses found for ${selectedMonth}` 
                            : "No transactions found"}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id} className="group hover:bg-muted/20 transition-colors" data-testid={`row-transaction-${transaction.id}`}>
                      <TableCell>
                        {transaction.type === 'income' ? (
                          <ArrowUpCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <ArrowDownCircle className="w-5 h-5 text-red-500" />
                        )}
                      </TableCell>
                      <TableCell className="font-medium text-muted-foreground whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5" />
                          <span data-testid={`date-${transaction.id}`}>{formatFriendlyDate(transaction.date)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-foreground">{transaction.name}</div>
                        <div className="text-xs text-muted-foreground sm:hidden">{transaction.reason}</div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                          {transaction.reason}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono font-medium">
                        <span className={transaction.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                          {transaction.type === 'income' ? '+' : '-'}{formatINR(Math.abs(transaction.amount))}
                        </span>
                      </TableCell>
                      <TableCell>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" data-testid={`button-delete-${transaction.id}`}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Transaction?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently remove the record for <strong>{transaction.name}</strong>.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => deleteTransaction(transaction.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </Layout>
  );
}
