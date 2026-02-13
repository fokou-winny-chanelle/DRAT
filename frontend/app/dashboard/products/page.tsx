"use client"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/Button"
import { DataTable } from "@/components/ui/data-table"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Category, categoryService } from "@/services/categoryService"
import { Product, productService } from "@/services/productService"
import { Filter, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { productColumns } from "./columns"
import { ProductDialog } from "./product-dialog"

export default function ProductsPage() {
  const [data, setData] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [showLowStock, setShowLowStock] = useState(false)

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const params: any = {}
      if (selectedCategory) params.category_id = selectedCategory
      if (showLowStock) params.low_stock = true // Backend needs to support this scope

      const result = await productService.getAll(params)
      setData(result.data || result)
    } catch (error) {
      console.error(error)
      toast.error("Failed to fetch products")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCategories = async () => {
      try {
          const cats = await categoryService.getAll();
          setCategories(cats);
      } catch (err) {
          console.error(err);
      }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchData()
  }, [selectedCategory, showLowStock])

  const handleEdit = (product: Product) => {
      setEditingProduct(product)
      setDialogOpen(true)
  }

  const handleDeleteClick = (product: Product) => {
      setProductToDelete(product)
      setDeleteOpen(true)
  }

  const confirmDelete = async () => {
      if (!productToDelete) return;
      try {
          await productService.delete(productToDelete.id)
          toast.success("Product deleted")
          fetchData()
      } catch (error) {
          toast.error("Failed to delete product")
      } finally {
          setDeleteOpen(false)
          setProductToDelete(null)
      }
  }

  const handleCreate = () => {
      setEditingProduct(null)
      setDialogOpen(true)
  }

  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Product Catalog</h2>
          <p className="text-muted-foreground">
            Manage your inventory items, services, and pricing.
          </p>
        </div>
        <div className="flex items-center space-x-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                        <Filter className="mr-2 h-4 w-4" />
                        Filter
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                        checked={showLowStock}
                        onCheckedChange={setShowLowStock}
                    >
                        Low Stock Only
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                     <DropdownMenuCheckboxItem
                        checked={selectedCategory === null}
                        onCheckedChange={() => setSelectedCategory(null)}
                    >
                        All Categories
                    </DropdownMenuCheckboxItem>
                    {categories.map(cat => (
                        <DropdownMenuCheckboxItem
                            key={cat.id}
                            checked={selectedCategory === cat.id}
                            onCheckedChange={() => setSelectedCategory(cat.id)}
                        >
                            {cat.name}
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" /> Add Product
            </Button>
        </div>
      </div>
      
      {isLoading ? (
          <div>Loading...</div>
      ) : (
        <DataTable data={data} columns={productColumns(handleEdit, handleDeleteClick)} searchKey="name" />
      )}

      <ProductDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        product={editingProduct} 
        onSuccess={fetchData} 
      />

       <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>
                This will permanently remove the product from the catalog. 
                Existing sales and stock records may prevent deletion.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
        </AlertDialog>
    </div>
  )
}
