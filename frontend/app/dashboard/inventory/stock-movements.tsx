"use client"

import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { StockMovement, stockService } from "@/services/stockService"
import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const movementColumns: ColumnDef<StockMovement>[] = [
  {
    accessorKey: "created_at",
    header: "Date/Time",
    cell: ({ row }) => format(new Date(row.original.created_at), "MMM dd, yyyy HH:mm")
  },
  {
    accessorKey: "product.name",
    header: "Product",
    cell: ({ row }) => row.original.product?.name || "Unknown Product"
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
        const variants: Record<string, "default" | "destructive" | "outline" | "secondary"> = {
            in: "default", // Greenish
            out: "destructive", // Red
            transfer: "outline",
            audit: "secondary"
        }
        return <Badge variant={variants[row.original.type] || "outline"} className="uppercase text-xs">{row.original.type}</Badge>
    }
  },
  {
    accessorKey: "quantity",
    header: "Quantity",
    cell: ({ row }) => {
        const isPositive = row.original.type === 'in';
        return (
            <span className={isPositive ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
                {isPositive ? "+" : "-"}{row.original.quantity}
            </span>
        )
    }
  },
  {
    accessorKey: "reason",
    header: "Reason",
  },
  {
    accessorKey: "user.name",
    header: "User",
    cell: ({ row }) => row.original.user?.name || "System"
  }
]

export function StockMovements() {
  const [data, setData] = useState<StockMovement[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const result = await stockService.getMovements()
      setData(result.data || result)
    } catch (error) {
      console.error(error)
      toast.error("Failed to fetch movements")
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
          <div>Loading movement history...</div>
      ) : (
        <DataTable data={data} columns={movementColumns} searchKey="product.name" />
      )}
    </div>
  )
}
