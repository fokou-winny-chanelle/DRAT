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
} from "@/components/ui/alert-dialog"; // Creating this file next
import { Button } from "@/components/ui/Button"
import { DataTable } from "@/components/ui/data-table"
import { User, userService } from "@/services/userService"
import { Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { columns } from "./columns"
import { UserDialog } from "./user-dialog"

export default function UsersPage() {
  const [data, setData] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const result = await userService.getAll() // Assuming API returns { data: [...] } or [...]
      // If result is paginated, it might be result.data
      // Let's check userService implementation. It returns response.data
      // If Laravel paginate is used, response.data has { data: [...], ...meta }
      // So we need result.data
      setData(result.data || result) 
    } catch (error) {
      console.error(error)
      toast.error("Failed to fetch users")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleEdit = (user: User) => {
      setEditingUser(user)
      setDialogOpen(true)
  }

  const handleDeleteClick = (user: User) => {
      setUserToDelete(user)
      setDeleteOpen(true)
  }

  const confirmDelete = async () => {
      if (!userToDelete) return;
      try {
          await userService.delete(userToDelete.id)
          toast.success("User deleted")
          fetchData()
      } catch (error) {
          toast.error("Failed to delete user")
      } finally {
          setDeleteOpen(false)
          setUserToDelete(null)
      }
  }

  const handleCreate = () => {
      setEditingUser(null)
      setDialogOpen(true)
  }

  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">User Management</h2>
          <p className="text-muted-foreground">
            Manage staff access, roles, and locations.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" /> Add User
          </Button>
        </div>
      </div>
      
      {isLoading ? (
          <div>Loading...</div>
      ) : (
        <DataTable data={data} columns={columns(handleEdit, handleDeleteClick)} searchKey="name" />
      )}

      <UserDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        user={editingUser} 
        onSuccess={fetchData} 
      />

       <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the user account
                and remove their data from our servers.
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
