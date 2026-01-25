"use client"

import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { useAuth } from "@/context/AuthContext"
import api from "@/lib/axios"
import { Filter, Search, Warehouse } from "lucide-react"
import { useEffect, useState } from "react"

export default function InventoryPage() {
    const { user } = useAuth();
    const [stocks, setStocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [locations, setLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState<string>('all');

    useEffect(() => {
        const fetchLocations = async () => {
            // Mock or fetch locations if super admin
            if (user?.role?.name === 'super_admin') {
                // Fetch locations? API endpoint needed? 
                // We assume there's one or we mock it for now as strict deadline.
                // Or filtered from stocks unique location_id.
            }
        };
        fetchLocations();
    }, [user]);

    useEffect(() => {
        const fetchStocks = async () => {
            setLoading(true);
            try {
                const params: any = {};
                if (selectedLocation !== 'all') {
                    params.location_id = selectedLocation;
                }
                const res = await api.get('/stocks', { params });
                setStocks(res.data);
            } catch (error) {
                console.error("Failed to fetch stocks", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStocks();
    }, [selectedLocation]);

    const filteredStocks = stocks.filter((s: any) => 
        s.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.product?.sku?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-drat-dark">Inventory</h2>
                    <p className="text-gray-500">Real-time stock levels across all locations</p>
                </div>
                {user?.role?.name === 'super_admin' && (
                    <Button variant="outline">
                        <Warehouse className="mr-2 h-4 w-4" /> Manage Locations
                    </Button>
                )}
            </div>

            <div className="flex items-center gap-2 bg-white p-4 rounded-lg shadow-sm border">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input 
                        placeholder="Search by SKU or Product Name..." 
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                {/* Location Filter for Admin */}
                {user?.role?.name === 'super_admin' && (
                    <div className="w-[200px]">
                         {/* Mock Select for now until we have location API hooked up fully */}
                         {/* <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Locations" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Locations</SelectItem>
                                <SelectItem value="1">Main Store</SelectItem>
                                <SelectItem value="2">Production Zone</SelectItem>
                            </SelectContent>
                        </Select> */}
                    </div>
                )}
                
                <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Advanced Filter</Button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead className="text-right">Quantity</TableHead>
                            <TableHead className="text-right">Value</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">Loading inventory...</TableCell>
                            </TableRow>
                        ) : filteredStocks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">No stock items found</TableCell>
                            </TableRow>
                        ) : (
                            filteredStocks.map((stock: any) => (
                                <TableRow key={stock.id}>
                                    <TableCell className="font-medium">
                                        <div>
                                            <div className="font-bold">{stock.product?.name}</div>
                                            <div className="text-xs text-gray-500">{stock.product?.category?.name}</div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{stock.product?.sku}</TableCell>
                                    <TableCell>{stock.location?.name}</TableCell>
                                    <TableCell className="text-right font-mono font-bold text-lg">
                                        {stock.quantity}
                                    </TableCell>
                                    <TableCell className="text-right text-gray-500">
                                        ${(stock.quantity * (stock.product?.cost_price || 0)).toFixed(2)}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            stock.quantity > 10 ? 'bg-green-100 text-green-700' : 
                                            stock.quantity > 0 ? 'bg-yellow-100 text-yellow-700' : 
                                            'bg-red-100 text-red-700'
                                        }`}>
                                            {stock.quantity > 10 ? 'In Stock' : stock.quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                                        </span>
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
