"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Product } from "@/services/productService"; // Use extended Product interface with stock
import { stockService } from "@/services/stockService"
import { ArrowRightLeft, Loader2, RefreshCw } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { AdjustmentDialog } from "./adjustment-dialog"

export default function InventoryPage() {
    const [products, setProducts] = useState<any[]>([]); // Use any for now as stockService returns enriched products
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const fetchStock = async () => {
        setLoading(true);
        try {
            const data = await stockService.getAll();
            setProducts(data);
        } catch (error) {
            toast.error("Failed to load inventory");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStock();
    }, []);

    const handleAdjust = (p: Product) => {
        setSelectedProduct(p);
        setIsDialogOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Inventory Control</h2>
                    <p className="text-muted-foreground">Real-time stock levels across all locations</p>
                </div>
                <Button variant="outline" size="icon" onClick={fetchStock} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </Button>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>SKU</TableHead>
                            <TableHead>Product Name</TableHead>
                            <TableHead>Global Stock</TableHead>
                            <TableHead>Location Breakdown</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                         {loading ? (
                            <TableRow><TableCell colSpan={5} className="h-24 text-center"><Loader2 className="inline h-4 w-4 animate-spin"/> Loading...</TableCell></TableRow>
                        ) : products.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No inventory data found.</TableCell></TableRow>
                        ) : (
                            products.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                                    <TableCell className="font-medium">{p.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={p.total_stock <= p.alert_threshold ? "destructive" : "secondary"}>
                                            {p.total_stock} {p.unit}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {p.stocks && p.stocks.length > 0 ? (
                                            p.stocks.map((s: any) => (
                                                <div key={s.id}>{s.location.name}: {s.quantity}</div>
                                            ))
                                        ) : (
                                            <span>No stock allocated</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleAdjust(p)}>
                                            <ArrowRightLeft className="mr-2 h-3 w-3" /> Adjust
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <AdjustmentDialog 
                open={isDialogOpen} 
                onOpenChange={setIsDialogOpen} 
                product={selectedProduct} 
                onSuccess={fetchStock} 
            />
        </div>
    )
}
