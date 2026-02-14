"use client"

import { Button } from "@/components/ui/Button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Workflow } from "lucide-react"
import { useState } from "react"
import { StockAdjustDialog } from "./stock-adjust-dialog"
import { StockMovements } from "./stock-movements"
import { StockOverview } from "./stock-overview"

export default function InventoryPage() {
    const [adjustOpen, setAdjustOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0); 

    const handleSuccess = () => {
        setRefreshKey(prev => prev + 1);
    }

  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Inventory Management</h2>
          <p className="text-muted-foreground">
            Monitor stock levels and track movements.
          </p>
        </div>
        
         <div className="flex items-center space-x-2">
            <Button onClick={() => setAdjustOpen(true)} variant="secondary">
                <Workflow className="mr-2 h-4 w-4" /> Stock Adjustment
            </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
            <TabsTrigger value="overview">Current Stock</TabsTrigger>
            <TabsTrigger value="movements">Movement History</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
            <StockOverview key={`overview-${refreshKey}`} />
        </TabsContent>
        <TabsContent value="movements" className="space-y-4">
            <StockMovements key={`movements-${refreshKey}`} />
        </TabsContent>
      </Tabs>

      <StockAdjustDialog open={adjustOpen} onOpenChange={setAdjustOpen} onSuccess={handleSuccess} />
    </div>
  )
}
