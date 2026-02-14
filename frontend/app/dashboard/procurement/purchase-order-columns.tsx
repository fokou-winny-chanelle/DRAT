"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/Button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { PurchaseOrder } from "@/services/purchaseOrderService"
import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { Eye, MoreHorizontal } from "lucide-react"

export const purchaseOrderColumns = (
    onView: (po: PurchaseOrder) => void
): ColumnDef<PurchaseOrder>[] => [
  {
    accessorKey: "id",
    header: "PO #",
    cell: ({ row }) => <span className="font-mono">PO-{String(row.original.id).padStart(4, '0')}</span>
  },
  {
    accessorKey: "supplier.name",
    header: "Supplier",
    cell: ({ row }) => <span className="font-medium">{row.original.supplier?.name || "Unknown"}</span>
  },
  {
    accessorKey: "order_date",
    header: "Date",
    cell: ({ row }) => row.original.order_date ? format(new Date(row.original.order_date), "MMM dd, yyyy") : "-"
  },
   {
    accessorKey: "expected_date",
    header: "Expected",
    cell: ({ row }) => row.original.expected_date ? format(new Date(row.original.expected_date), "MMM dd, yyyy") : "-"
  },
  {
    accessorKey: "total_amount",
    header: "Total",
    cell: ({ row }) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(row.original.total_amount) || 0)
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
        const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
            pending: "secondary",
            ordered: "default",
            received: "outline", // Greenish usually, but outline for now
            cancelled: "destructive"
        }
        return <Badge variant={variants[row.original.status] || "outline"} className="capitalize">{row.original.status}</Badge>
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const po = row.original
 
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onView(po)}>
              <Eye className="mr-2 h-4 w-4" /> View Details
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
