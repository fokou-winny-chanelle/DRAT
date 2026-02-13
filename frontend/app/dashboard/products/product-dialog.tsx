"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Upload, X } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/Button"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/Input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Category, categoryService } from "@/services/categoryService"
import { Product, productService } from "@/services/productService"
import { toast } from "sonner"

const productSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(2),
  category_id: z.string().min(1),
  type: z.enum(["physical", "service"]),
  unit: z.string().min(1),
  cost_price: z.coerce.number().min(0),
  pricing_type: z.enum(["fixed", "variable"]),
  fixed_price: z.coerce.number().optional(),
  minimum_price: z.coerce.number().optional(),
  status: z.boolean().default(true),
  low_stock_threshold: z.coerce.number().min(0).default(5),
  description: z.string().optional(),
})

interface ProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
  onSuccess: () => void
}

export function ProductDialog({ open, onOpenChange, product, onSuccess }: ProductDialogProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      category_id: "",
      type: "physical",
      unit: "pcs",
      cost_price: 0,
      pricing_type: "fixed",
      fixed_price: 0,
      minimum_price: 0,
      status: true,
      low_stock_threshold: 5,
      description: "",
    },
  })

    useEffect(() => {
        if (open) {
             categoryService.getAll().then(setCategories).catch(console.error);

            if (product) {
                form.reset({
                    name: product.name,
                    sku: product.sku,
                    category_id: String(product.category_id),
                    type: product.type,
                    unit: product.unit,
                    cost_price: product.cost_price,
                    pricing_type: product.pricing_type,
                    fixed_price: product.fixed_price,
                    minimum_price: product.minimum_price,
                    status: !!product.status,
                    low_stock_threshold: product.low_stock_threshold,
                    description: product.description || "",
                })
                setImagePreview(product.image_url || null)
            } else {
                form.reset({
                    name: "",
                    sku: "",
                    category_id: "",
                    type: "physical",
                    unit: "pcs",
                    cost_price: 0,
                    pricing_type: "fixed",
                    fixed_price: 0,
                    minimum_price: 0,
                    status: true,
                    low_stock_threshold: 5,
                    description: "",
                })
                setImagePreview(null)
            }
            setImageFile(null)
        }
    }, [open, product, form])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setImageFile(file)
          const reader = new FileReader();
          reader.onloadend = () => {
              setImagePreview(reader.result as string)
          }
          reader.readAsDataURL(file)
      }
  }

  async function onSubmit(values: z.infer<typeof productSchema>) {
    setIsLoading(true)
    try {
        const payload = {
            ...values,
            category_id: parseInt(values.category_id),
            image: imageFile
        }

      if (product) {
        await productService.update(product.id, payload)
        toast.success("Product updated")
      } else {
        await productService.create(payload)
        toast.success("Product created")
      }
      onSuccess()
      onOpenChange(false)
    } catch (error) {
      toast.error("Operation failed")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] sm:max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "New Product"}</DialogTitle>
          <DialogDescription>
            Configure product details, pricing, and inventory settings.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Image Upload Area */}
                <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg bg-muted/20">
                    {imagePreview ? (
                        <div className="relative h-32 w-32">
                            <img src={imagePreview} alt="Preview" className="h-full w-full object-cover rounded-md" />
                            <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                onClick={() => {
                                    setImagePreview(null)
                                    setImageFile(null)
                                }}
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </div>
                    ) : (
                        <div className="text-center">
                            <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                            <label htmlFor="image-upload" className="cursor-pointer text-sm text-primary hover:underline">
                                Upload Product Image
                            </label>
                            <input 
                                id="image-upload" 
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                        </div>
                    )}
                </div>

                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl>
                            <Input placeholder="Wireless Mouse" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>SKU code</FormLabel>
                        <FormControl>
                            <Input placeholder="WM-001" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                  control={form.control}
                  name="category_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map(cat => (
                              <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="physical">Physical Item</SelectItem>
                                <SelectItem value="service">Service</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="pricing_type"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Pricing Model</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="fixed">Fixed Price</SelectItem>
                                    <SelectItem value="variable">Variable / Weighted</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="fixed_price"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Selling Price</FormLabel>
                            <FormControl>
                                <Input type="number" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                 <FormField
                        control={form.control}
                        name="cost_price"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Cost per Unit</FormLabel>
                            <FormControl>
                                <Input type="number" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="low_stock_threshold"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Low Stock Alert Level</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                
                 <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 col-span-1 md:col-span-2">
                                <div className="space-y-0.5">
                                    <FormLabel className="text-base">Active Status</FormLabel>
                                    <FormDescription>
                                    Product will be visible in POS and Inventory.
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />

            </div>
            
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {product ? "Save changes" : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
