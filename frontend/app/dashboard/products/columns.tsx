"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/Button"
import { Checkbox } from "@/components/ui/checkbox"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Product } from "@/services/productService"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Package, Pencil, Trash } from "lucide-react"

export const productColumns = (
    onEdit: (product: Product) => void, 
    onDelete: (product: Product) => void
): ColumnDef<Product>[] => [
{
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
      accessorKey: "image",
      header: "Image",
      cell: ({ row }) => {
          const image = row.original.image_url;
          return (
              <Avatar className="h-10 w-10 rounded-md border">
                  <AvatarImage src={image} alt={row.original.name} />
                  <AvatarFallback className="rounded-md bg-muted"><Package className="h-5 w-5 opacity-50" /></AvatarFallback>
              </Avatar>
          )
      }
  },
  {
    accessorKey: "name",
    header: "Product Name",
    cell: ({ row }) => {
        return (
            <div className="flex flex-col">
                <span className="font-medium">{row.original.name}</span>
                <span className="text-xs text-muted-foreground">{row.original.sku}</span>
            </div>
        )
    }
  },
  {
    accessorKey: "category.name",
    header: "Category",
    cell: ({ row }) => <span className="capitalize">{row.original.category?.name || "Uncategorized"}</span>
  },
  {
      accessorKey: "stock_quantity", // Computed or from relation
      header: "Stock",
      cell: ({ row }) => {
          const stock = row.original.stock_quantity ?? 0;
          const threshold = row.original.low_stock_threshold ?? 5;
          const isLow = stock <= threshold;
          
          return (
              <Badge variant={isLow ? "destructive" : "secondary"}>
                  {stock} {row.original.unit}
              </Badge>
          )
      }
  },
  {
      accessorKey: "fixed_price", // Or cost_price based on type
      header: "Price",
      cell: ({ row }) => {
          const price = row.original.pricing_type === 'fixed' ? row.original.fixed_price : row.original.cost_price; // Simplify logic for display
          return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(price) || 0)
      }
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
        <Badge variant={row.original.status ? "default" : "outline"} className={row.original.status ? "bg-green-600 hover:bg-green-700" : "text-muted-foreground"}>
            {row.original.status ? "Active" : "Inactive"}
        </Badge>
    )
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const product = row.original
 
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
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onEdit(product)}>
                <Pencil className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
             <DropdownMenuItem onClick={() => onDelete(product)} className="text-destructive focus:text-destructive">
                <Trash className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
