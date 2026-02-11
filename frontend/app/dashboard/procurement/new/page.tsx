"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { procurementService } from "@/services/procurementService"
import { Product, productService } from "@/services/productService"
import { Supplier, supplierService } from "@/services/supplierService"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

const poSchema = z.object({
  supplier_id: z.string().min(1, "Supplier is required"),
  notes: z.string().optional(),
  items: z.array(z.object({
      product_id: z.string().min(1, "Product is required"),
      quantity: z.number().min(1, "Qty must be >= 1"),
      unit_cost: z.number().min(0, "Cost must be >= 0"),
  })).min(1, "At least one item is required"),
})

type PoFormValues = z.infer<typeof poSchema>

export default function NewPurchaseOrderPage() {
    const router = useRouter();
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loadingFull, setLoadingFull] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<PoFormValues>({
        resolver: zodResolver(poSchema),
        defaultValues: {
            supplier_id: '',
            notes: '',
            items: [{ product_id: '', quantity: 1, unit_cost: 0 }]
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items"
    });

    // Load Data
    useEffect(() => {
        const loadData = async () => {
            try {
                const [sData, pData] = await Promise.all([
                    supplierService.getAll(),
                    productService.getAll()
                ]);
                setSuppliers(sData);
                setProducts(pData);
            } catch (error) {
                toast.error("Failed to load suppliers/products");
            } finally {
                setLoadingFull(false);
            }
        };
        loadData();
    }, []);

    // Watch items for total calculation
    const watchedItems = watch("items");
    const totalAmount = watchedItems.reduce((sum, item) => {
        return sum + (Number(item.quantity || 0) * Number(item.unit_cost || 0));
    }, 0);

    const handleProductChange = (index: number, productId: string) => {
        setValue(`items.${index}.product_id`, productId);
        // Auto-fill cost from product details if available
        const product = products.find(p => String(p.id) === productId);
        if (product) {
            setValue(`items.${index}.unit_cost`, Number(product.cost));
        }
    };

    const onSubmit = async (data: PoFormValues) => {
        try {
            const payload = {
                ...data,
                items: data.items.map(i => ({
                    product_id: parseInt(i.product_id),
                    quantity: i.quantity,
                    unit_cost: i.unit_cost
                }))
            };
            await procurementService.create(payload);
            toast.success("Purchase Order created");
            router.push('/dashboard/procurement');
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to create order");
        }
    };

    if (loadingFull) return <div className="flex h-96 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                 <Link href="/dashboard/procurement">
                    <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
                </Link>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Create Purchase Order</h2>
                    <p className="text-muted-foreground">Draft a new order for a supplier</p>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                     <Card>
                        <CardContent className="pt-6">
                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="supplier">Supplier</Label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        {...register("supplier_id")}
                                    >
                                        <option value="">Select Supplier</option>
                                        {suppliers.map(s => (
                                            <option key={s.id} value={s.id}>{s.name}</option>
                                        ))}
                                    </select>
                                    {errors.supplier_id && <p className="text-red-500 text-xs">{errors.supplier_id.message}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <Input {...register("notes")} placeholder="Optional notes for this order" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-muted/50">
                         <CardContent className="pt-6 flex flex-col justify-center items-center h-full">
                            <div className="text-center">
                                <p className="text-sm font-medium text-muted-foreground">Estimated Total</p>
                                <h3 className="text-4xl font-bold text-primary">${totalAmount.toFixed(2)}</h3>
                            </div>
                         </CardContent>
                    </Card>
                </div>

                <Card>
                    <div className="p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-medium">Order Items</h3>
                            <Button type="button" variant="secondary" size="sm" onClick={() => append({ product_id: '', quantity: 1, unit_cost: 0 })}>
                                <Plus className="mr-2 h-4 w-4" /> Add Item
                            </Button>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[40%]">Product</TableHead>
                                    <TableHead className="w-[20%]">Quantity</TableHead>
                                    <TableHead className="w-[20%]">Unit Cost</TableHead>
                                    <TableHead className="w-[10%] text-right">Total</TableHead>
                                    <TableHead className="w-[10%]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fields.map((field, index) => {
                                    const qty = watchedItems[index]?.quantity || 0;
                                    const cost = watchedItems[index]?.unit_cost || 0;
                                    return (
                                        <TableRow key={field.id}>
                                            <TableCell>
                                                <select
                                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                                                    {...register(`items.${index}.product_id`)}
                                                    onChange={(e) => handleProductChange(index, e.target.value)}
                                                >
                                                    <option value="">Select Product...</option>
                                                    {products.map(p => (
                                                        <option key={p.id} value={p.id}>{p.name} (Qty: {p.stock})</option>
                                                    ))}
                                                </select>
                                                {errors.items?.[index]?.product_id && <p className="text-red-500 text-xs mt-1">Required</p>}
                                            </TableCell>
                                            <TableCell>
                                                <Input 
                                                    type="number" 
                                                    {...register(`items.${index}.quantity`, { valueAsNumber: true })} 
                                                    className="h-9"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Input 
                                                    type="number" 
                                                    step="0.01"
                                                    {...register(`items.${index}.unit_cost`, { valueAsNumber: true })} 
                                                    className="h-9"
                                                />
                                            </TableCell>
                                            <TableCell className="text-right font-mono">
                                                ${(qty * cost).toFixed(2)}
                                            </TableCell>
                                            <TableCell>
                                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="text-destructive hover:text-destructive">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                         {errors.items && <p className="text-red-500 text-sm mt-4">{errors.items.message}</p>}
                    </div>
                </Card>

                <div className="flex justify-end gap-4">
                    <Link href="/dashboard/procurement">
                        <Button variant="outline" type="button">Cancel</Button>
                    </Link>
                    <Button type="submit" disabled={isSubmitting} size="lg">
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Create Order
                    </Button>
                </div>
            </form>
        </div>
    )
}
