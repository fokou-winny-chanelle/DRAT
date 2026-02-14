"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/Button"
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
import { Textarea } from "@/components/ui/textarea"
import { Location, locationService } from "@/services/locationService"
import { Product, productService } from "@/services/productService"
import { stockService } from "@/services/stockService"
import { toast } from "sonner"

const adjustmentSchema = z.object({
  product_id: z.string().min(1, "Product is required"),
  type: z.enum(["in", "out"]),
  quantity: z.coerce.number().min(1, "Quantity must be positive"),
  reason: z.string().min(3, "Reason is required"),
  location_id: z.string().optional(),
})

interface StockAdjustDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function StockAdjustDialog({ open, onOpenChange, onSuccess }: StockAdjustDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])

  const form = useForm<z.infer<typeof adjustmentSchema>>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      product_id: "",
      type: "in",
      quantity: 1,
      reason: "",
      location_id: "",
    },
  })

  useEffect(() => {
      if (open) {
          productService.getAll({ page: 1 }).then((res: any) => {
              setProducts(Array.isArray(res) ? res : res.data || [])
          })
          locationService.getAll().then(setLocations).catch(console.error)
          form.reset()
      }
  }, [open, form])

  async function onSubmit(values: z.infer<typeof adjustmentSchema>) {
    setIsLoading(true)
    try {
      await stockService.adjust({
          product_id: parseInt(values.product_id),
          type: values.type,
          quantity: values.quantity,
          reason: values.reason,
          location_id: values.location_id ? parseInt(values.location_id) : undefined
      })
      toast.success("Stock adjusted successfully")
      onSuccess()
      onOpenChange(false)
    } catch (error) {
      toast.error("Adjustment failed")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Manual Stock Adjustment</DialogTitle>
          <DialogDescription>
            Record damaged goods, corrections, or unexpected stock.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="product_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {products.map(prod => (
                          <SelectItem key={prod.id} value={String(prod.id)}>{prod.name} (SKU: {prod.sku})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Action</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="in">Add Stock (+)</SelectItem>
                          <SelectItem value="out">Remove Stock (-)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>

            <FormField
                control={form.control}
                name="location_id"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Location (Optional)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Global / Default" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="">All Locations</SelectItem>
                            {locations.map(loc => (
                                <SelectItem key={loc.id} value={String(loc.id)}>{loc.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />

             <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason</FormLabel>
                  <FormControl>
                    <Textarea placeholder="E.g., damaged in transit, audit correction..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Adjustment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
