import { Layout } from "@/components/Layout";
import { TransactionForm } from "@/components/TransactionForm";

export default function AddMoney() {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl font-bold font-display text-foreground">Add Transaction</h1>
          <p className="text-muted-foreground mt-2">Record income (Udhar) or expense manually.</p>
        </div>

        <div className="bg-gradient-to-br from-primary/5 via-background to-secondary/50 p-1 rounded-2xl">
          <TransactionForm 
            type="income" 
            showTypeSelector={true}
            title="New Transaction"
            description="Fill in the details below to add money or record an expense."
          />
        </div>
      </div>
    </Layout>
  );
}
