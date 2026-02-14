"use client"

import { Button } from "@/components/ui/Button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { PurchaseOrdersView } from "./purchase-orders-view"
import { SuppliersView } from "./suppliers-view"

export default function ProcurementPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("orders");

  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Procurement</h2>
          <p className="text-muted-foreground">
            Manage purchase orders and supplier relationships.
          </p>
        </div>
        
         <div className="flex items-center space-x-2">
            {activeTab === 'orders' && (
                <Button onClick={() => router.push('/dashboard/procurement/new')}>
                    <Plus className="mr-2 h-4 w-4" /> Create Order
                </Button>
            )}
        </div>
      </div>

      <Tabs defaultValue="orders" className="space-y-4" onValueChange={setActiveTab}>
        <TabsList>
            <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
            <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
        </TabsList>
        <TabsContent value="orders" className="space-y-4">
            <PurchaseOrdersView />
        </TabsContent>
        <TabsContent value="suppliers" className="space-y-4">
            <SuppliersView />
        </TabsContent>
      </Tabs>
    </div>
  )
}
