"use client"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import api from "@/lib/axios"
import { PackageCheck, Plus } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function ProcurementPage() {
    const [pos, setPos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPOs = async () => {
            try {
                const res = await api.get('/purchase-orders');
                setPos(res.data.data || res.data);
            } catch (error) {
                console.error("Failed to fetch POs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPOs();
    }, []);

    const handleReceive = async (poId: number) => {
        // Ideally opens a modal to confirm quantity received.
        // For now, auto-receive full amount for demo
        const po: any = pos.find((p: any) => p.id === poId);
        if (!po) return;

        const receivedItems = po.items.map((item: any) => ({
            item_id: item.id,
            quantity: item.quantity_ordered - item.quantity_received
        })).filter((i: any) => i.quantity > 0);

        if (receivedItems.length === 0) return alert('Nothing to receive');

        try {
            await api.post(`/purchase-orders/${poId}/receive`, { received_items: receivedItems });
            window.location.reload();
        } catch (error) {
            alert('Receive failed');
        }
    };

    const StatusBadge = ({ status }: { status: string }) => {
        let variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" = "default";
        if (status === 'received') variant = 'success';
        if (status === 'highlighted') variant = 'warning'; // 'ordered'
        if (status === 'ordered') variant = 'info';
        
        return <Badge variant={variant} className="capitalize">{status}</Badge>
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-drat-dark">Procurement</h2>
                    <p className="text-gray-500">Manage suppliers and purchase orders</p>
                </div>
                <Link href="/dashboard/procurement/new">
                    <Button className="bg-drat-red">
                        <Plus className="mr-2 h-4 w-4" /> New PO
                    </Button>
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>PO #</TableHead>
                            <TableHead>Supplier</TableHead>
                            <TableHead>Expected Date</TableHead>
                            <TableHead>Total Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-4">Loading...</TableCell></TableRow>
                        ) : pos.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-4">No purchase orders found</TableCell></TableRow>
                        ) : (
                            pos.map((po: any) => (
                                <TableRow key={po.id}>
                                    <TableCell className="font-medium">{po.po_number}</TableCell>
                                    <TableCell>{po.supplier?.name || 'Unknown'}</TableCell>
                                    <TableCell>{po.expected_delivery_date ? new Date(po.expected_delivery_date).toLocaleDateString() : 'N/A'}</TableCell>
                                    <TableCell>${parseFloat(po.total_amount).toFixed(2)}</TableCell>
                                    <TableCell><StatusBadge status={po.status} /></TableCell>
                                    <TableCell className="text-right">
                                        {po.status === 'ordered' && (
                                            <Button size="sm" onClick={() => handleReceive(po.id)} className="bg-green-600 hover:bg-green-700">
                                                <PackageCheck className="w-3 h-3 mr-1" /> Receive
                                            </Button>
                                        )}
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
