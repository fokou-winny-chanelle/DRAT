"use client"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { useAuth } from "@/context/AuthContext"
import api from "@/lib/axios"
import { Check, Factory, Plus } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function ProductionPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.get('/production');
                setOrders(res.data.data || res.data);
            } catch (error) {
                console.error("Failed to fetch production orders", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const handleApprove = async (id: number) => {
        try {
            await api.post(`/production/${id}/approve`);
            window.location.reload();
        } catch (error) {
            alert('Approval failed');
        }
    };

    const handleComplete = async (id: number) => {
        try {
            await api.post(`/production/${id}/complete`);
            window.location.reload();
        } catch (error) {
            alert('Completion failed');
        }
    };

    const StatusBadge = ({ status }: { status: string }) => {
        let variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" = "default";
        if (status === 'completed') variant = 'success';
        if (status === 'approved') variant = 'info';
        if (status === 'draft') variant = 'secondary';
        
        return <Badge variant={variant} className="capitalize">{status}</Badge>
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-drat-dark">Production</h2>
                    <p className="text-gray-500">Manage manufacturing and raw material processing</p>
                </div>
                <Link href="/dashboard/production/new">
                    <Button className="bg-drat-red">
                        <Plus className="mr-2 h-4 w-4" /> New Production Run
                    </Button>
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Batch #</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead>Quantity</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-4">Loading...</TableCell></TableRow>
                        ) : orders.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-4">No production orders found</TableCell></TableRow>
                        ) : (
                            orders.map((po: any) => (
                                <TableRow key={po.id}>
                                    <TableCell className="font-medium">{po.batch_number}</TableCell>
                                    <TableCell>{po.product?.name || 'Unknown'}</TableCell>
                                    <TableCell>{po.quantity_to_produce}</TableCell>
                                    <TableCell><StatusBadge status={po.status} /></TableCell>
                                    <TableCell>{new Date(po.created_at).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        {po.status === 'draft' && (
                                            <Button size="sm" onClick={() => handleApprove(po.id)} className="bg-blue-600 hover:bg-blue-700">
                                                <Check className="w-3 h-3 mr-1" /> Approve
                                            </Button>
                                        )}
                                         {po.status === 'approved' && (
                                            <Button size="sm" onClick={() => handleComplete(po.id)} className="bg-green-600 hover:bg-green-700">
                                                <Factory className="w-3 h-3 mr-1" /> Complete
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
