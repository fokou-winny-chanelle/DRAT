"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Location, locationService } from "@/services/locationService"
import { Product, productService } from "@/services/productService"
import { TransferRequest, transferService } from "@/services/transferService"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CheckCircle, Loader2, PackageCheck, Plus, RefreshCw } from "lucide-react"
import { useEffect, useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

// --- Dialog Component ---
const transferSchema = z.object({
  from_store_id: z.string().min(1),
  to_store_id: z.string().min(1),
  notes: z.string().optional(),
  items: z.array(z.object({
      product_id: z.string().min(1),
      quantity: z.number().min(1),
  })).min(1),
})

function NewTransferDialog({ onSuccess }: { onSuccess: () => void }) {
    const [open, setOpen] = useState(false);
    const [locations, setLocations] = useState<Location[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    const { register, control, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(transferSchema),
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
             await transferService.create({
                 ...data,
                 items: data.items.map((i: any) => ({
                     product_id: parseInt(i.product_id),
                     quantity: i.quantity
                 }))
             });
             toast.success("Transfer requested");
             setOpen(false);
             onSuccess();
        } catch (error) {
            toast.error("Failed to create request");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> New Request</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader><DialogTitle>New Stock Transfer</DialogTitle></DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>From (Source)</Label>
                            <select className="w-full border rounded p-2" {...register("from_store_id")}>
                                <option value="">Select Source</option>
                                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <Label>To (Destination)</Label>
                            <select className="w-full border rounded p-2" {...register("to_store_id")}>
                                <option value="">Select Dest</option>
                                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    <div className="border p-4 rounded">
                        <Label>Items</Label>
                        {fields.map((field, index) => (
                            <div key={field.id} className="flex gap-2 mt-2">
                                <select className="flex-1 border rounded p-2" {...register(`items.${index}.product_id` as const)}>
                                    <option value="">Select Product...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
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
export default function TransfersPage() {
    const [transfers, setTransfers] = useState<TransferRequest[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTransfers = async () => {
        setLoading(true);
        try {
            const data: any = await transferService.getAll();
            setTransfers(data.data ? data.data : data); // Handle pagination structure if present
        } catch (error) {
            toast.error("Failed to load transfers");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTransfers(); }, []);

    const handleApprove = async (id: number) => {
        try { await transferService.approve(id); toast.success("Approved & In Transit"); fetchTransfers(); } 
        catch { toast.error("Action failed"); }
    };

    const handleReceive = async (id: number) => {
        try { await transferService.receive(id); toast.success("Received & Stock Updated"); fetchTransfers(); } 
        catch { toast.error("Action failed"); }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                     <h2 className="text-3xl font-bold tracking-tight text-foreground">Stock Transfers</h2>
                     <p className="text-muted-foreground">Manage inter-branch movements</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={fetchTransfers}><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></Button>
                    <NewTransferDialog onSuccess={fetchTransfers} />
                </div>
            </div>

            <div className="rounded-md border bg-card">
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>From</TableHead>
                            <TableHead>To</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? <TableRow><TableCell colSpan={6} className="text-center h-24"><Loader2 className="inline animate-spin"/> Loading...</TableCell></TableRow> :
                        transfers.map(t => (
                            <TableRow key={t.id}>
                                <TableCell className="font-mono">#{t.id}</TableCell>
                                <TableCell>{t.from_store?.name}</TableCell>
                                <TableCell>{t.to_store?.name}</TableCell>
                                <TableCell>
                                    <Badge variant={
                                        t.status === 'completed' ? 'default' : 
                                        t.status === 'in_transit' ? 'secondary' : 
                                        t.status === 'pending' ? 'outline' : 'destructive'
                                    }>
                                        {t.status.toUpperCase()}
                                    </Badge>
                                </TableCell>
                                <TableCell>{format(new Date(t.created_at), 'MMM dd, HH:mm')}</TableCell>
                                <TableCell className="text-right gap-2 flex justify-end">
                                    {t.status === 'pending' && (
                                        <Button size="sm" onClick={() => handleApprove(t.id)}>
                                            <CheckCircle className="mr-1 h-3 w-3" /> Approve
                                        </Button>
                                    )}
                                    {t.status === 'in_transit' && (
                                        <Button size="sm" variant="secondary" onClick={() => handleReceive(t.id)}>
                                            <PackageCheck className="mr-1 h-3 w-3" /> Receive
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
