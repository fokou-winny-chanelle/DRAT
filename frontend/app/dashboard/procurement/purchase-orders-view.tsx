"use client"

import { DataTable } from "@/components/ui/data-table"
import { PurchaseOrder, purchaseOrderService } from "@/services/purchaseOrderService"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { purchaseOrderColumns } from "./purchase-order-columns"

export function PurchaseOrdersView() {
  const [data, setData] = useState<PurchaseOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const result = await purchaseOrderService.getAll()
      setData(result.data || result)
    } catch (error) {
      console.error(error)
      toast.error("Failed to fetch purchase orders")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleView = (po: PurchaseOrder) => {
      router.push(`/dashboard/procurement/${po.id}`)
  }

  return (
    <div className="space-y-4">
      {isLoading ? (
          <div>Loading...</div>
      ) : (
        <DataTable data={data} columns={purchaseOrderColumns(handleView)} searchKey="id" />
      )}
    </div>
  )
}
