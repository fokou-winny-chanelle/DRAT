"use client"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import { useAuth } from "@/context/AuthContext"
import api from "@/lib/axios"
import { CheckCircle, Plus, Truck } from "lucide-react"
import { useEffect, useState } from "react"

export default function TransfersPage() {
    const { user } = useAuth();
    const [transfers, setTransfers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransfers = async () => {
            try {
                const res = await api.get('/transfers');
                setTransfers(res.data.data || res.data); // Adjust for pagination if needed
            } catch (error) {
                console.error("Failed to fetch transfers", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTransfers();
    }, []);

    const incoming = transfers.filter((t: any) => t.to_store_id === user?.location_id || (user?.role?.name === 'super_admin' && t.status !== 'completed'));
    const outgoing = transfers.filter((t: any) => t.from_store_id === user?.location_id || user?.role?.name === 'super_admin');

    const handleApprove = async (id: number) => {
        try {
            await api.post(`/transfers/${id}/approve`);
            window.location.reload(); // Simple reload for now
        } catch (error) {
            alert('Approval failed');
        }
    };

    const handleReceive = async (id: number) => {
        try {
            await api.post(`/transfers/${id}/receive`);
            window.location.reload(); 
        } catch (error) {
            alert('Receive failed');
        }
    };

    const StatusBadge = ({ status }: { status: string }) => {
        let variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" = "default";
        if (status === 'completed') variant = 'success';
        if (status === 'pending') variant = 'warning';
        if (status === 'in_transit') variant = 'info';
        
        return <Badge variant={variant} className="capitalize">{status.replace('_', ' ')}</Badge>
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-drat-dark">Stock Transfers</h2>
                    <p className="text-gray-500">Manage inter-store movements</p>
                </div>
                <Button className="bg-drat-red">
                    <Plus className="mr-2 h-4 w-4" /> New Transfer
                </Button>
            </div>

            <Tabs defaultValue="incoming" className="w-full">
                <TabsList>
                    <TabsTrigger value="incoming">Incoming Requests</TabsTrigger>
                    <TabsTrigger value="outgoing">Outgoing History</TabsTrigger>
                </TabsList>
                
                <TabsContent value="incoming" className="space-y-4">
                    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>From Location</TableHead>
                                    <TableHead>Requested By</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={6} className="text-center py-4">Loading...</TableCell></TableRow>
                                ) : incoming.length === 0 ? (
                                    <TableRow><TableCell colSpan={6} className="text-center py-4">No incoming requests</TableCell></TableRow>
                                ) : (
                                    incoming.map((t: any) => (
                                        <TableRow key={t.id}>
                                            <TableCell className="font-medium">#{t.id}</TableCell>
                                            <TableCell>{t.from_store?.name}</TableCell>
                                            <TableCell>{t.requester?.name}</TableCell>
                                            <TableCell><StatusBadge status={t.status} /></TableCell>
                                            <TableCell>{new Date(t.created_at).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                {t.status === 'in_transit' && (
                                                    <Button size="sm" onClick={() => handleReceive(t.id)} className="bg-green-600 hover:bg-green-700">
                                                        <CheckCircle className="w-3 h-3 mr-1" /> Receive
                                                    </Button>
                                                )}
                                                {/* If I am the source store or admin, I can approve pending? 
                                                    Logic for 'incoming' vs 'outgoing' is tricky depending on perspective.
                                                    Usually 'Incoming' shows what is coming TO me.
                                                    So I can only 'Receive' if In Transit.
                                                    Approval is done by Source Store sending it OUT.
                                                 */}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                <TabsContent value="outgoing" className="space-y-4">
                    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>To Location</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={5} className="text-center py-4">Loading...</TableCell></TableRow>
                                ) : outgoing.length === 0 ? (
                                    <TableRow><TableCell colSpan={5} className="text-center py-4">No outgoing transfers</TableCell></TableRow>
                                ) : (
                                    outgoing.map((t: any) => (
                                        <TableRow key={t.id}>
                                            <TableCell className="font-medium">#{t.id}</TableCell>
                                            <TableCell>{t.to_store?.name}</TableCell>
                                            <TableCell><StatusBadge status={t.status} /></TableCell>
                                            <TableCell>{new Date(t.created_at).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                {t.status === 'pending' && (
                                                    <Button size="sm" onClick={() => handleApprove(t.id)} className="bg-blue-600 hover:bg-blue-700">
                                                        <Truck className="w-3 h-3 mr-1" /> Approve & Ship
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
