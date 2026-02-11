"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, userService } from "@/services/userService"
import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

const userSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().optional().or(z.literal('')), 
  role_id: z.string().min(1, "Role is required"), 
  location_id: z.string().optional(),
})

type UserFormValues = z.infer<typeof userSchema>

interface UserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user?: User | null;
    onSuccess: () => void;
}

export function UserDialog({ open, onOpenChange, user, onSuccess }: UserDialogProps) {
    const isEditing = !!user;

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<UserFormValues>({
        resolver: zodResolver(userSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            role_id: '',
            location_id: '',
        }
    });

    useEffect(() => {
        if (user) {
            setValue('name', user.name);
            setValue('email', user.email);
            setValue('role_id', String(user.role_id || user.role?.id || ''));
            setValue('location_id', String(user.location_id || user.location?.id || ''));
        } else {
            reset({
              name: '',
              email: '',
              password: '',
              role_id: '',
              location_id: ''
            });
        }
    }, [user, setValue, reset]);

    const onSubmit = async (data: UserFormValues) => {
        try {
            const payload: any = { ...data };
            if (!payload.password) delete payload.password; // Don't send empty password on update

            if (payload.role_id) payload.role_id = parseInt(payload.role_id);
            if (payload.location_id) payload.location_id = parseInt(payload.location_id);
            else delete payload.location_id; 

            if (isEditing && user) {
                await userService.update(user.id, payload);
                toast.success("User updated successfully");
            } else {
                if (!payload.password) {
                     toast.error("Password is required for new users");
                     return;
                }
                await userService.create(payload);
                toast.success("User created successfully");
            }
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to save user");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{isEditing ? "Edit User" : "Add User"}</DialogTitle>
                    <DialogDescription>
                        {isEditing ? "Update user details. Leave password blank to keep current." : "Create a new user for the system."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <div className="col-span-3">
                            <Input id="name" {...register("name")} className="col-span-3" />
                            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">Email</Label>
                        <div className="col-span-3">
                            <Input id="email" type="email" {...register("email")} className="col-span-3" />
                            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="password" className="text-right">Password</Label>
                        <div className="col-span-3">
                            <Input id="password" type="password" {...register("password")} className="col-span-3" placeholder={isEditing ? "(Unchanged)" : ""} />
                            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="role" className="text-right">Role</Label>
                        <div className="col-span-3">
                             {/* Native select for simplicity in prototype, ideal is Select component but mapping value is tricky without RHF Controller */}
                            <select 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                {...register("role_id")}
                            >
                                <option value="">Select Role</option>
                                <option value="1">Super Admin</option>
                                <option value="2">Store Manager</option>
                                <option value="3">Cashier</option>
                                <option value="4">Production</option>
                            </select>
                            {errors.role_id && <p className="text-xs text-red-500 mt-1">{errors.role_id.message}</p>}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="location" className="text-right">Location</Label>
                         <div className="col-span-3">
                            <select 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                {...register("location_id")}
                            >
                                <option value="">None (HQ)</option>
                                <option value="1">Store 1</option>
                                <option value="2">Main Warehouse</option>
                            </select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving..." : "Save changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
