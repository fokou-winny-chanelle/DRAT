"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { procurementService, PurchaseOrder } from "@/services/procurementService"
import { format } from "date-fns"
import { Eye, Loader2, Plus, RefreshCw } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export default function ProcurementPage() {
    const [orders, setOrders] = useState<PurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await procurementService.getAll();
            setOrders(data);
        } catch (error) {
            toast.error("Failed to load purchase orders");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Purchase Orders</h2>
                    <p className="text-muted-foreground">Track and manage supplier orders</p>
                </div>
                <div className="flex items-center gap-2">
                     <Button variant="outline" size="icon" onClick={fetchOrders} disabled={loading}>
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    </Button>
                    <Link href="/dashboard/procurement/new">
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> New Order
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>PO #</TableHead>
                            <TableHead>Supplier</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                         {loading ? (
                            <TableRow><TableCell colSpan={6} className="h-24 text-center"><Loader2 className="inline h-4 w-4 animate-spin"/> Loading...</TableCell></TableRow>
                        ) : orders.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No orders found.</TableCell></TableRow>
                        ) : (
                            orders.map((po) => (
                                <TableRow key={po.id}>
                                    <TableCell className="font-medium">PO-{po.id.toString().padStart(4, '0')}</TableCell>
                                    <TableCell>{po.supplier?.name || 'Unknown'}</TableCell>
                                    <TableCell>{format(new Date(po.order_date), 'MMM dd, yyyy')}</TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            po.status === 'completed' ? 'default' : 
                                            po.status === 'pending' ? 'secondary' : 'outline'
                                        }>
                                            {po.status.toUpperCase()}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">${Number(po.total_amount).toFixed(2)}</TableCell>
                                    <TableCell className="text-right">
                                        {/* TODO: View Details / Receive Modal */}
                                        <Button variant="ghost" size="icon">
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
