"use client"

import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { useAuth } from "@/context/AuthContext"
import api from "@/lib/axios"
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function NewPOPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [formData, setFormData] = useState({
        supplier_id: '',
        po_number: `PO-${Date.now()}`,
        expected_delivery_date: '',
        items: [{ product_id: '', quantity: 1, unit_cost: 0 }]
    });

    useEffect(() => {
        const fetchMeta = async () => {
            try {
                // Mock suppliers or fetch if endpoint exists (I didn't implement Supplier CRUD fully in frontend, assume pre-seeded)
                // Let's mock suppliers if empty
                // const supRes = await api.get('/suppliers'); 
                // setSuppliers(supRes.data);
                
                // For now, let's hardcode one supplier since we didn't build supplier UI
                setSuppliers([{id: 1, name: 'Main Supplier'}]); 

                const prodRes = await api.get('/products');
                setProducts(prodRes.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchMeta();
    }, []);

    const handleItemChange = (index: number, field: string, value: any) => {
        const newItems: any = [...formData.items];
        newItems[index][field] = value;
        setFormData({ ...formData, items: newItems });
    };

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { product_id: '', quantity: 1, unit_cost: 0 }]
        });
    };

    const removeItem = (index: number) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData({ ...formData, items: newItems });
    };

    const calculateTotal = () => {
        return formData.items.reduce((sum, item) => sum + (item.quantity * item.unit_cost), 0);
    };

    const handleSubmit = async () => {
        try {
            await api.post('/purchase-orders', {
                ...formData,
                store_id: user?.location_id || 1, // Default to 1 if admin
                items: formData.items.map(item => ({
                    ...item,
                    quantity_ordered: item.quantity // Map to backend expected key
                }))
            });
            router.push('/dashboard/procurement');
        } catch (error: any) {
            alert('Failed to create PO: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/procurement">
                    <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
                </Link>
                <h2 className="text-2xl font-bold tracking-tight text-drat-dark">Create Purchase Order</h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader><CardTitle>Order Details</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">PO Number</label>
                            <Input value={formData.po_number} onChange={(e) => setFormData({...formData, po_number: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Supplier</label>
                            {/* Simple Select Mock */}
                            <select 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={formData.supplier_id}
                                onChange={(e) => setFormData({...formData, supplier_id: e.target.value})}
                            >
                                <option value="">Select Supplier</option>
                                {suppliers.map((s: any) => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                         <div className="space-y-2">
                            <label className="text-sm font-medium">Expected Delivery</label>
                            <Input type="date" value={formData.expected_delivery_date} onChange={(e) => setFormData({...formData, expected_delivery_date: e.target.value})} />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between items-center text-lg font-bold">
                            <span>Total Estimated:</span>
                            <span>${calculateTotal().toFixed(2)}</span>
                        </div>
                        <Button className="w-full bg-drat-gold text-drat-dark font-bold hover:bg-amber-500" onClick={handleSubmit}>
                            <Save className="mr-2 h-4 w-4" /> Create Order
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Order Items</CardTitle>
                        <Button size="sm" onClick={addItem}><Plus className="mr-2 h-4 w-4" /> Add Item</Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {formData.items.map((item, index) => (
                        <div key={index} className="flex gap-4 items-end border-b pb-4 last:border-0 last:pb-0">
                            <div className="flex-1 space-y-2">
                                <label className="text-xs font-medium">Product</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={item.product_id}
                                    onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                                >
                                    <option value="">Select Product</option>
                                    {products.map((p: any) => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-24 space-y-2">
                                <label className="text-xs font-medium">Qty</label>
                                <Input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))} />
                            </div>
                            <div className="w-32 space-y-2">
                                <label className="text-xs font-medium">Unit Cost</label>
                                <Input type="number" value={item.unit_cost} onChange={(e) => handleItemChange(index, 'unit_cost', parseFloat(e.target.value))} />
                            </div>
                            <div className="w-24 pt-6 text-right font-medium text-sm">
                                ${(item.quantity * item.unit_cost).toFixed(2)}
                            </div>
                            <Button variant="ghost" size="icon" className="text-red-500 mb-0.5" onClick={() => removeItem(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    )
}
