"use client"

import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { Product, productService } from "@/services/productService"
import { ColumnDef } from "@tanstack/react-table"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const inventoryColumns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Product",
    cell: ({ row }) => (
         <div className="flex flex-col">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">SKU: {row.original.sku}</span>
        </div>
    )
  },
  {
    accessorKey: "category.name",
    header: "Category",
    cell: ({ row }) => <span className="capitalize">{row.original.category?.name || "Uncategorized"}</span>
  },
  {
      accessorKey: "stock_quantity", 
      header: "Current Stock",
      cell: ({ row }) => {
          const stock = row.original.stock_quantity ?? 0;
          const threshold = row.original.low_stock_threshold ?? 5;
          const isLow = stock <= threshold;
          
          return (
              <Badge variant={isLow ? "destructive" : "outline"} className="text-base">
                  {stock} {row.original.unit}
              </Badge>
          )
      }
  },
   {
      accessorKey: "cost_price",
      header: "Unit Cost",
      cell: ({ row }) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(row.original.cost_price) || 0)
  },
]

export function StockOverview() {
  const [data, setData] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const result = await productService.getAll()
      setData(result.data || result)
    } catch (error) {
      console.error(error)
      toast.error("Failed to fetch inventory")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="space-y-4">
      {isLoading ? (
          <div>Loading stock data...</div>
      ) : (
        <DataTable data={data} columns={inventoryColumns} searchKey="name" />
      )}
    </div>
  )
}
