"use client"

import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import api from "@/lib/axios"
import { ArrowLeft, Save } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function NewProductionPage() {
    const router = useRouter();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // We assume backend handles BOM logic on creation or we select raw materials here.
    // Simplifying to Product + Qty for MVP.
    const [formData, setFormData] = useState({
        product_id: '',
        quantity_to_produce: 10,
        batch_number: `BATCH-${Date.now()}`
    });

    useEffect(() => {
        const fetchProducts = async () => {
             const res = await api.get('/products'); 
             setProducts(res.data);
        };
        fetchProducts();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/production', formData);
            router.push('/dashboard/production');
        } catch (error: any) {
            alert('Failed to create production order: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/production">
                    <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
                </Link>
                <h2 className="text-2xl font-bold tracking-tight text-drat-dark">New Production Run</h2>
            </div>

            <Card>
                <CardHeader><CardTitle>Production Details</CardTitle></CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                         <div className="space-y-2">
                            <label className="text-sm font-medium">Batch Number</label>
                            <Input value={formData.batch_number} onChange={(e) => setFormData({...formData, batch_number: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Product to Produce</label>
                             <select 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                required
                                value={formData.product_id}
                                onChange={(e) => setFormData({...formData, product_id: e.target.value})}
                            >
                                <option value="">Select Product</option>
                                {products.map((p: any) => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-500">Raw materials will be deducted automatically based on BOM.</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Quantity</label>
                            <Input required type="number" min="1" value={formData.quantity_to_produce} onChange={(e) => setFormData({...formData, quantity_to_produce: parseInt(e.target.value)})} />
                        </div>

                        <div className="pt-4">
                            <Button type="submit" className="w-full bg-drat-gold text-drat-dark font-bold hover:bg-amber-500" disabled={loading}>
                                <Save className="mr-2 h-4 w-4" /> Initialize Production
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
