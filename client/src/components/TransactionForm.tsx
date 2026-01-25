import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useCreateTransaction } from "@/hooks/use-transactions";
import { Loader2, Calendar as CalendarIcon, IndianRupee } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.string().min(1, "Amount is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  reason: z.string().min(1, "Reason is required"),
  date: z.string().min(1, "Date is required"),
});

type FormData = z.infer<typeof formSchema>;

interface TransactionFormProps {
  type?: "income" | "expense";
  isCollection?: boolean;
  defaultReason?: string;
  title?: string;
  description?: string;
  showTypeSelector?: boolean;
}

export function TransactionForm({ 
  type: defaultType = "income", 
  isCollection = false, 
  defaultReason = "",
  title,
  description,
  showTypeSelector = false
}: TransactionFormProps) {
  const { mutate, isPending } = useCreateTransaction();
  const [transactionType, setTransactionType] = useState<"income" | "expense">(defaultType);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      reason: defaultReason,
      name: "",
      amount: "",
    }
  });

  const onSubmit = (data: FormData) => {
    const amountInPaise = Math.round(parseFloat(data.amount) * 100);
    
    mutate({
      name: data.name,
      amount: amountInPaise,
      reason: data.reason,
      date: new Date(data.date).toISOString(),
      type: transactionType,
      isCollection,
    }, {
      onSuccess: () => {
        reset();
      }
    });
  };

  return (
    <Card className="border-none shadow-lg shadow-black/5 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-display">{title || "Add Transaction"}</CardTitle>
        <CardDescription>{description || "Enter the details below."}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {showTypeSelector && (
            <div className="space-y-2">
              <Label>Transaction Type</Label>
              <Select value={transactionType} onValueChange={(v) => setTransactionType(v as "income" | "expense")}>
                <SelectTrigger className="h-12" data-testid="select-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income (Add Money / Udhar)</SelectItem>
                  <SelectItem value="expense">Expense (Withdrawal)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Name (Sender/Receiver)</Label>
            <Input 
              id="name" 
              placeholder="e.g. Ramesh Kumar" 
              className="h-12 bg-background/50 border-input/50 focus:bg-background transition-colors"
              data-testid="input-name"
              {...register("name")} 
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input 
                id="amount" 
                type="number" 
                step="0.01" 
                placeholder="0.00" 
                className="pl-10 h-12 bg-background/50 border-input/50 focus:bg-background transition-colors font-mono text-lg"
                data-testid="input-amount"
                {...register("amount")} 
              />
            </div>
            {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason / Category</Label>
            <Input 
              id="reason" 
              placeholder="e.g. Daily Collection, Loan Repayment" 
              className="h-12 bg-background/50 border-input/50 focus:bg-background transition-colors"
              data-testid="input-reason"
              {...register("reason")} 
            />
            {errors.reason && <p className="text-sm text-destructive">{errors.reason.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input 
                id="date" 
                type="date" 
                className="pl-10 h-12 bg-background/50 border-input/50 focus:bg-background transition-colors"
                data-testid="input-date"
                {...register("date")} 
              />
            </div>
            {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-lg font-medium shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
            disabled={isPending}
            data-testid="button-submit"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              "Confirm & Add"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
