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
import { Location, locationService } from "@/services/locationService"
import { Product } from "@/services/productService"
import { stockService } from "@/services/stockService"
import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

const adjustmentSchema = z.object({
  quantity: z.number().int().refine(val => val !== 0, "Quantity cannot be zero"),
  location_id: z.string().min(1, "Location is required"),
  type: z.enum(['adjustment', 'loss', 'return']),
  reason: z.string().min(3, "Reason is required"),
})

type AdjustmentFormValues = z.infer<typeof adjustmentSchema>

interface AdjustmentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: Product | null;
    onSuccess: () => void;
}

export function AdjustmentDialog({ open, onOpenChange, product, onSuccess }: AdjustmentDialogProps) {
    const [locations, setLocations] = useState<Location[]>([]);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<AdjustmentFormValues>({
        resolver: zodResolver(adjustmentSchema),
        defaultValues: {
            quantity: 0,
            location_id: '',
            type: 'adjustment',
            reason: ''
        }
    });

    useEffect(() => {
        if (open) {
             locationService.getAll().then(setLocations).catch(() => toast.error("Failed to load locations"));
             reset();
        }
    }, [open, reset]);

    const onSubmit = async (data: AdjustmentFormValues) => {
        if (!product) return;
        try {
            await stockService.adjust({
                product_id: product.id,
                location_id: parseInt(data.location_id),
                quantity: data.quantity,
                type: data.type,
                reason: data.reason
            });
            toast.success("Stock adjusted successfully");
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error("Failed to adjust stock");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Adjust Stock: {product?.name}</DialogTitle>
                    <DialogDescription>
                        Manually increase or decrease stock levels.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                         <Label className="text-right">Type</Label>
                         <div className="col-span-3">
                             <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" {...register("type")}>
                                <option value="adjustment">Correction</option>
                                <option value="loss">Loss/Damage (Negative)</option>
                                <option value="return">Return (Positive)</option>
                             </select>
                         </div>
                    </div>

                     <div className="grid grid-cols-4 items-center gap-4">
                         <Label className="text-right">Location</Label>
                         <div className="col-span-3">
                             <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" {...register("location_id")}>
                                <option value="">Select Location</option>
                                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                             </select>
                             {errors.location_id && <p className="text-red-500 text-xs">{errors.location_id.message}</p>}
                         </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Quantity</Label>
                        <div className="col-span-3">
                            <Input type="number" {...register("quantity", { valueAsNumber: true })} placeholder="+/- Amount" />
                             {errors.quantity && <p className="text-red-500 text-xs">{errors.quantity.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Reason</Label>
                        <div className="col-span-3">
                            <Input {...register("reason")} placeholder="e.g. Audit correction" />
                             {errors.reason && <p className="text-red-500 text-xs">{errors.reason.message}</p>}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            Confirm Adjustment
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
