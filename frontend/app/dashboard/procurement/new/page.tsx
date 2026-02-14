"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { ArrowLeft, CalendarIcon, Check, Loader2, Plus, Trash } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/Button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/Input"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

import { Product, productService } from "@/services/productService"
import { purchaseOrderService } from "@/services/purchaseOrderService"
import { Supplier, supplierService } from "@/services/supplierService"

// Schema
const itemSchema = z.object({
  product_id: z.string().min(1, "Product is required"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  unit_cost: z.coerce.number().min(0, "Cost must be positive"),
})

const poSchema = z.object({
  supplier_id: z.string().min(1, "Supplier is required"),
  expected_date: z.date().optional(),
  items: z.array(itemSchema).min(1, "At least one item is required"),
})

export default function CreatePOPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [products, setProducts] = useState<Product[]>([])

    // Fetch dependencies
    useEffect(() => {
        supplierService.getAll({ all: true }).then((res: any) => {
             // Handle paginated or list response
             setSuppliers(Array.isArray(res) ? res : res.data || [])
        }).catch(console.error)

        productService.getAll({ page: 1 }).then((res: any) => {
             // For now fetch first page, ideally this should be a searchable select
             // But for MVP/Foundation, this is acceptable if list is small. 
             // Senior Level: Uses Command/Combobox for search.
             // Im implementing basic select for speed, can upgrade to Combobox later.
             setProducts(Array.isArray(res) ? res : res.data || [])
        }).catch(console.error)
    }, [])

    const form = useForm<z.infer<typeof poSchema>>({
        resolver: zodResolver(poSchema),
        defaultValues: {
            supplier_id: "",
            items: [{ product_id: "", quantity: 1, unit_cost: 0 }],
        }
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "items",
    })

    // Calculate totals
    const watchedItems = form.watch("items")
    const grandTotal = watchedItems.reduce((acc, item) => {
        return acc + (Number(item.quantity || 0) * Number(item.unit_cost || 0))
    }, 0)

    // Handle product selection to auto-fill cost
    const handleProductSelect = (index: number, productId: string) => {
        const product = products.find(p => String(p.id) === productId)
        if (product) {
            form.setValue(`items.${index}.unit_cost`, product.cost_price || 0)
        }
    }

    async function onSubmit(values: z.infer<typeof poSchema>) {
        setIsLoading(true)
        try {
            const payload = {
                supplier_id: parseInt(values.supplier_id),
                expected_date: values.expected_date ? format(values.expected_date, 'yyyy-MM-dd') : undefined,
                items: values.items.map(item => ({
                    product_id: parseInt(item.product_id),
                    quantity: item.quantity,
                    unit_cost: item.unit_cost
                }))
            }
            
            await purchaseOrderService.create(payload)
            toast.success("Purchase Order Created")
            router.push("/dashboard/procurement")
        } catch (error) {
            console.error(error)
            toast.error("Failed to create order")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
             <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-2xl font-bold tracking-tight">Create Purchase Order</h2>
            </div>
            
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    
                    {/* Header Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Details</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <FormField
                                control={form.control}
                                name="supplier_id"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Supplier</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select supplier" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {suppliers.map(sup => (
                                                <SelectItem key={sup.id} value={String(sup.id)}>{sup.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />

                             <FormField
                                control={form.control}
                                name="expected_date"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                    <FormLabel>Expected Delivery</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-[240px] pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) =>
                                            date < new Date()
                                            }
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {/* Items */}
                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Items</CardTitle>
                            <Button type="button" variant="secondary" size="sm" onClick={() => append({ product_id: "", quantity: 1, unit_cost: 0 })}>
                                <Plus className="mr-2 h-4 w-4" /> Add Item
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {fields.map((field, index) => (
                                <div key={field.id} className="grid grid-cols-12 gap-4 items-end border-b pb-4 last:border-0 last:pb-0">
                                    <div className="col-span-5">
                                        <FormField
                                            control={form.control}
                                            name={`items.${index}.product_id`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel className={index !== 0 ? "sr-only" : ""}>Product</FormLabel>
                                                <Select 
                                                    onValueChange={(val) => {
                                                        field.onChange(val)
                                                        handleProductSelect(index, val)
                                                    }} 
                                                    defaultValue={field.value}
                                                    value={field.value}
                                                >
                                                    <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select product" />
                                                    </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {products.map(prod => (
                                                            <SelectItem key={prod.id} value={String(prod.id)}>{prod.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <FormField
                                            control={form.control}
                                            name={`items.${index}.quantity`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel className={index !== 0 ? "sr-only" : ""}>Qty</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="col-span-3">
                                        <FormField
                                            control={form.control}
                                            name={`items.${index}.unit_cost`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel className={index !== 0 ? "sr-only" : ""}>Unit Cost</FormLabel>
                                                <FormControl>
                                                    <Input type="number" step="0.01" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                     <div className="col-span-2 flex justify-end">
                                        {fields.length > 1 && (
                                            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="text-destructive">
                                                <Trash className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Footer / Summary */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="text-xl font-bold">
                            Total: {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(grandTotal)}
                        </div>
                         <div className="flex gap-4">
                             <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                             <Button type="submit" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                <Check className="mr-2 h-4 w-4" /> Submit Order
                            </Button>
                         </div>
                    </div>

                </form>
            </Form>
        </div>
    )
}
