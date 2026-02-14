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
import { Supplier, supplierService } from "@/services/supplierService"
import { Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { supplierColumns } from "./supplier-columns"
import { SupplierDialog } from "./supplier-dialog"

export function SuppliersView() {
  const [data, setData] = useState<Supplier[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null)

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const result = await supplierService.getAll()
      setData(result.data || result)
    } catch (error) {
      console.error(error)
      toast.error("Failed to fetch suppliers")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleEdit = (supplier: Supplier) => {
      setEditingSupplier(supplier)
      setDialogOpen(true)
  }

  const handleDeleteClick = (supplier: Supplier) => {
      setSupplierToDelete(supplier)
      setDeleteOpen(true)
  }

  const confirmDelete = async () => {
      if (!supplierToDelete) return;
      try {
          await supplierService.delete(supplierToDelete.id)
          toast.success("Supplier deleted")
          fetchData()
      } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to delete supplier")
      } finally {
          setDeleteOpen(false)
          setSupplierToDelete(null)
      }
  }

  const handleCreate = () => {
      setEditingSupplier(null)
      setDialogOpen(true)
  }

  return (
    <div className="space-y-4">
        <div className="flex justify-end">
             <Button onClick={handleCreate} size="sm">
                <Plus className="mr-2 h-4 w-4" /> Add Supplier
            </Button>
        </div>
        
      {isLoading ? (
          <div>Loading...</div>
      ) : (
        <DataTable data={data} columns={supplierColumns(handleEdit, handleDeleteClick)} searchKey="name" />
      )}

      <SupplierDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        supplier={editingSupplier} 
        onSuccess={fetchData} 
      />

       <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Delete Supplier?</AlertDialogTitle>
            <AlertDialogDescription>
                This will delete the supplier record. If they have existing purchase orders, 
                delete needs to be prevented (Backend handled).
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
