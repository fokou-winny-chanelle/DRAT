"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Category, categoryService } from "@/services/categoryService"
import { Product, productService } from "@/services/productService"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

const productSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(2),
  category_id: z.string().min(1),
  type: z.enum(['physical', 'service']),
  unit: z.string().min(1),
  cost_price: z.number().min(0),
  pricing_type: z.enum(['fixed', 'variable']),
  fixed_price: z.number().optional(),
  minimum_price: z.number().optional(),
  alert_threshold: z.number().min(0).default(10),
  description: z.string().optional(),
})

type ProductFormValues = z.infer<typeof productSchema>

interface ProductDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product?: Product | null;
    onSuccess: () => void;
}

export function ProductDialog({ open, onOpenChange, product, onSuccess }: ProductDialogProps) {
    const isEditing = !!product;
    const [categories, setCategories] = useState<Category[]>([]);
    const [imageFile, setImageFile] = useState<File | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            type: 'physical',
            pricing_type: 'fixed',
            unit: 'piece',
            alert_threshold: 10,
             cost_price: 0,
             fixed_price: 0
        }
    });

    const pricingType = watch('pricing_type');

    useEffect(() => {
        categoryService.getAll().then(setCategories);
    }, []);

    useEffect(() => {
        if (product) {
            setValue('name', product.name);
            setValue('sku', product.sku);
            setValue('category_id', String(product.category_id));
            setValue('type', product.type);
            setValue('unit', product.unit);
            setValue('cost_price', Number(product.cost_price));
            setValue('pricing_type', product.pricing_type);
            setValue('fixed_price', Number(product.fixed_price));
            setValue('minimum_price', Number(product.minimum_price));
            setValue('alert_threshold', Number(product.alert_threshold));
            setValue('description', product.description || '');
        } else {
            reset({
                name: '', sku: '', category_id: '', type: 'physical', unit: 'piece', 
                cost_price: 0, pricing_type: 'fixed', fixed_price: 0, minimum_price: 0, 
                alert_threshold: 10, description: ''
            });
        }
        setImageFile(null);
    }, [product, setValue, reset]);

    const onSubmit = async (data: ProductFormValues) => {
        try {
            const formData = new FormData();
            formData.append('name', data.name);
            formData.append('sku', data.sku);
            formData.append('category_id', data.category_id);
            formData.append('type', data.type);
            formData.append('unit', data.unit);
            formData.append('cost_price', String(data.cost_price));
            formData.append('pricing_type', data.pricing_type);
            if (data.fixed_price) formData.append('fixed_price', String(data.fixed_price));
            if (data.minimum_price) formData.append('minimum_price', String(data.minimum_price));
            formData.append('alert_threshold', String(data.alert_threshold));
            if (data.description) formData.append('description', data.description);
            formData.append('status', '1');

            if (imageFile) {
                formData.append('image', imageFile);
            }

            if (isEditing && product) {
                await productService.update(product.id, formData);
                toast.success("Product updated");
            } else {
                await productService.create(formData);
                toast.success("Product created");
            }
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to save product");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEditing ? "Edit Product" : "Add Product"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                             <Label htmlFor="name">Name</Label>
                             <Input {...register("name")} />
                             {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
                        </div>
                         <div className="grid gap-2">
                             <Label htmlFor="sku">SKU</Label>
                             <Input {...register("sku")} />
                              {errors.sku && <p className="text-red-500 text-xs">{errors.sku.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                             <Label htmlFor="category">Category</Label>
                             <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" {...register("category_id")}>
                                <option value="">Select Category</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                             </select>
                              {errors.category_id && <p className="text-red-500 text-xs">{errors.category_id.message}</p>}
                        </div>
                         <div className="grid gap-2">
                             <Label htmlFor="unit">Unit</Label>
                             <Input {...register("unit")} placeholder="e.g. piece, box" />
                        </div>
                    </div>

                     <div className="grid grid-cols-3 gap-4">
                        <div className="grid gap-2">
                             <Label>Type</Label>
                             <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" {...register("type")}>
                                <option value="physical">Physical</option>
                                <option value="service">Service</option>
                             </select>
                        </div>
                         <div className="grid gap-2">
                             <Label>Cost Price</Label>
                             <Input type="number" step="0.01" {...register("cost_price", { valueAsNumber: true })} />
                        </div>
                         <div className="grid gap-2">
                             <Label>Pricing Type</Label>
                             <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" {...register("pricing_type")}>
                                <option value="fixed">Fixed</option>
                                <option value="variable">Variable</option>
                             </select>
                        </div>
                    </div>

                    {pricingType === 'fixed' && (
                         <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Selling Price</Label>
                                <Input type="number" step="0.01" {...register("fixed_price", { valueAsNumber: true })} />
                            </div>
                         </div>
                    )}

                    <div className="grid gap-2">
                         <Label>Alert Threshold (Low Stock)</Label>
                         <Input type="number" {...register("alert_threshold", { valueAsNumber: true })} />
                    </div>

                    <div className="grid gap-2">
                         <Label>Description</Label>
                         <Input {...register("description")} />
                    </div>

                    <div className="grid gap-2">
                        <Label>Product Image</Label>
                        <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                    </div>

                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                            Save Product
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
