"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Location, locationService } from "@/services/locationService"
import { ProductionRequest, productionService } from "@/services/productionService"
import { Product, productService } from "@/services/productService"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CheckCircle, Factory, Loader2, Plus, RefreshCw } from "lucide-react"
import { useEffect, useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

// --- Dialog Component ---
const prodSchema = z.object({
  production_location_id: z.string().min(1),
  store_id: z.string().min(1),
  notes: z.string().optional(),
  items: z.array(z.object({
      product_id: z.string().min(1),
      quantity: z.number().min(1),
  })).min(1),
})

function NewProductionDialog({ onSuccess }: { onSuccess: () => void }) {
    const [open, setOpen] = useState(false);
    const [locations, setLocations] = useState<Location[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    const { register, control, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(prodSchema),
        defaultValues: { items: [{ product_id: '', quantity: 1 }] }
    });
    
    const { fields, append, remove } = useFieldArray({ control, name: "items" });

    useEffect(() => {
        if (open) {
            Promise.all([locationService.getAll(), productService.getAll()])
                .then(([l, p]) => { setLocations(l); setProducts(p); });
        }
    }, [open]);

    const onSubmit = async (data: any) => {
        try {
             await productionService.create({
                 ...data,
                 items: data.items.map((i: any) => ({
                     product_id: parseInt(i.product_id),
                     quantity: i.quantity
                 }))
             });
             toast.success("Production requested");
             setOpen(false);
             onSuccess();
        } catch (error) {
            toast.error("Failed to create request");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> New Order</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader><DialogTitle>New Production Order</DialogTitle></DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Production Site</Label>
                            <select className="w-full border rounded p-2" {...register("production_location_id")}>
                                <option value="">Select Factory/Zone</option>
                                {locations.map(l => <option key={l.id} value={l.id}>{l.name} ({l.type})</option>)}
                            </select>
                        </div>
                        <div>
                            <Label>Target Store</Label>
                            <select className="w-full border rounded p-2" {...register("store_id")}>
                                <option value="">Select Store</option>
                                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    <div className="border p-4 rounded">
                        <Label>Items to Produce</Label>
                        {fields.map((field, index) => (
                            <div key={field.id} className="flex gap-2 mt-2">
                                <select className="flex-1 border rounded p-2" {...register(`items.${index}.product_id` as const)}>
                                    <option value="">Select Product...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                                <Input type="number" className="w-24" {...register(`items.${index}.quantity` as const, { valueAsNumber: true })} />
                                <Button type="button" variant="ghost" onClick={() => remove(index)}>×</Button>
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ product_id: '', quantity: 1 })}>+ Add Item</Button>
                    </div>

                    <Button type="submit">Submit Request</Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}

// --- Main Page ---
export default function ProductionPage() {
    const [requests, setRequests] = useState<ProductionRequest[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const data: any = await productionService.getAll();
            setRequests(data.data ? data.data : data);
        } catch (error) {
            toast.error("Failed to load production orders");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRequests(); }, []);

    const handleApprove = async (r: ProductionRequest) => {
        if (!confirm("Approve this order?")) return;
        try { 
            // Auto-approve formatted items
            const items = r.items.map(i => ({ item_id: i.id, quantity_approved: i.quantity_requested }));
            await productionService.approve(r.id, items); 
            toast.success("Order Approved"); 
            fetchRequests(); 
        } 
        catch { toast.error("Action failed"); }
    };

    const handleComplete = async (id: number) => {
        try { await productionService.complete(id); toast.success("Production Completed"); fetchRequests(); } 
        catch { toast.error("Action failed"); }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                     <h2 className="text-3xl font-bold tracking-tight text-foreground">Production/Manufacturing</h2>
                     <p className="text-muted-foreground">Manage work orders and output</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={fetchRequests}><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></Button>
                    <NewProductionDialog onSuccess={fetchRequests} />
                </div>
            </div>

            <div className="rounded-md border bg-card">
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? <TableRow><TableCell colSpan={5} className="text-center h-24"><Loader2 className="inline animate-spin"/> Loading...</TableCell></TableRow> :
                        requests.map(r => (
                            <TableRow key={r.id}>
                                <TableCell className="font-mono">#{r.id}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{r.production_location?.name}</span>
                                        <span className="text-xs text-muted-foreground">To: {r.store?.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={
                                        r.status === 'completed' ? 'default' : 
                                        r.status === 'approved' ? 'secondary' : 
                                        r.status === 'pending' ? 'outline' : 'destructive'
                                    }>
                                        {r.status.toUpperCase()}
                                    </Badge>
                                </TableCell>
                                <TableCell>{format(new Date(r.created_at), 'MMM dd, HH:mm')}</TableCell>
                                <TableCell className="text-right gap-2 flex justify-end">
                                    {r.status === 'pending' && (
                                        <Button size="sm" onClick={() => handleApprove(r)}>
                                            <CheckCircle className="mr-1 h-3 w-3" /> Approve
                                        </Button>
                                    )}
                                    {r.status === 'approved' && (
                                        <Button size="sm" variant="secondary" onClick={() => handleComplete(r.id)}>
                                            <Factory className="mr-1 h-3 w-3" /> Complete
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
