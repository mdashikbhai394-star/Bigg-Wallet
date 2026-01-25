import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useCreateTransaction } from "@/hooks/use-transactions";
import { Loader2, Calendar as CalendarIcon, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Schema for the form input (slightly different from API schema due to amount handling)
const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.string().min(1, "Amount is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  reason: z.string().min(1, "Reason is required"),
  date: z.string().min(1, "Date is required"),
});

type FormData = z.infer<typeof formSchema>;

interface TransactionFormProps {
  type: "income" | "expense";
  isCollection?: boolean;
  defaultReason?: string;
  title?: string;
  description?: string;
}

export function TransactionForm({ 
  type, 
  isCollection = false, 
  defaultReason = "",
  title,
  description
}: TransactionFormProps) {
  const { mutate, isPending } = useCreateTransaction();
  const { toast } = useToast();
  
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
    // Convert string amount to cents integer
    const amountInCents = Math.round(parseFloat(data.amount) * 100);
    
    mutate({
      name: data.name,
      amount: amountInCents,
      reason: data.reason,
      date: new Date(data.date).toISOString(), // Use ISO string for timestamp
      type,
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
          <div className="space-y-2">
            <Label htmlFor="name">Payer Name</Label>
            <Input 
              id="name" 
              placeholder="e.g. John Doe" 
              className="h-12 bg-background/50 border-input/50 focus:bg-background transition-colors"
              {...register("name")} 
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input 
                id="amount" 
                type="number" 
                step="0.01" 
                placeholder="0.00" 
                className="pl-10 h-12 bg-background/50 border-input/50 focus:bg-background transition-colors font-mono text-lg"
                {...register("amount")} 
              />
            </div>
            {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason / Category</Label>
            <Input 
              id="reason" 
              placeholder="e.g. Daily Collection" 
              className="h-12 bg-background/50 border-input/50 focus:bg-background transition-colors"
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
                {...register("date")} 
              />
            </div>
            {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-lg font-medium shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
            disabled={isPending}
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
