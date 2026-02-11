"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/context/AuthContext"
import { Product, productService } from "@/services/productService"
import { salesService } from "@/services/salesService"
import { Banknote, CreditCard, LayoutDashboard, Loader2, Search, ShoppingCart, Trash2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

interface CartItem extends Product {
    cartQuantity: number;
}

export default function POSPage() {
    const { user, logout } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [checkoutOpen, setCheckoutOpen] = useState(false);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const data = await productService.getAll();
            setProducts(data);
        } catch (error) {
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = useMemo(() => {
        return products.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            p.sku.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [products, searchQuery]);

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => 
                    item.id === product.id 
                        ? { ...item, cartQuantity: item.cartQuantity + 1 } 
                        : item
                );
            }
            return [...prev, { ...product, cartQuantity: 1 }];
        });
    };

    const updateQuantity = (productId: number, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                return { ...item, cartQuantity: Math.max(1, item.cartQuantity + delta) };
            }
            return item;
        }));
    };

    const removeFromCart = (productId: number) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const cartTotal = useMemo(() => {
        return cart.reduce((sum, item) => {
            const price = item.pricing_type === 'fixed' ? Number(item.fixed_price) : 0; // TODO logic
            return sum + (price * item.cartQuantity);
        }, 0);
    }, [cart]);

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setProcessing(true);
        try {
            await salesService.create({
                store_id: user?.location_id || 1, // Fallback if no location
                payment_method: paymentMethod,
                items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.cartQuantity
                }))
            });
            toast.success("Sale completed successfully!");
            setCart([]);
            setCheckoutOpen(false);
            loadProducts(); // Refresh stock
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Transaction failed");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="flex h-screen flex-col md:flex-row overflow-hidden bg-background">
            {/* Left: Product Grid */}
            <div className="flex-1 flex flex-col h-full overflow-hidden border-r">
                <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-6">
                    <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                        <LayoutDashboard className="h-5 w-5" />
                        <span className="">Dashboard</span>
                    </Link>
                    <div className="ml-auto w-full max-w-sm relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search products..."
                            className="w-full bg-background pl-8"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                </header>
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                         <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {filteredProducts.map(product => (
                                <Card 
                                    key={product.id} 
                                    className="cursor-pointer hover:border-primary transition-colors overflow-hidden flex flex-col"
                                    onClick={() => addToCart(product)}
                                >
                                    <div className="aspect-square relative bg-muted">
                                         {product.image_url ? (
                                            <Image 
                                                src={`http://localhost:8000${product.image_url}`} 
                                                alt={product.name} 
                                                fill 
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">IMG</div>
                                        )}
                                        {/* Stock Badge */}
                                        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                            {product.stock || 0}
                                        </div>
                                    </div>
                                    <CardContent className="p-4 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-semibold truncate">{product.name}</h3>
                                            <p className="text-sm text-muted-foreground">{product.sku}</p>
                                        </div>
                                        <div className="mt-2 font-bold text-lg text-primary">
                                            ${Number(product.fixed_price || 0).toFixed(2)}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                    {filteredProducts.length === 0 && !loading && (
                        <div className="text-center py-10 text-muted-foreground">No products found</div>
                    )}
                </div>
            </div>

            {/* Right: Cart */}
            <div className="w-full md:w-[400px] flex flex-col h-full bg-muted/20">
                <header className="flex h-14 items-center justify-between border-b px-6 bg-background">
                    <div className="flex items-center gap-2 font-semibold">
                        <ShoppingCart className="h-5 w-5" />
                        Current Order
                    </div>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setCart([])} disabled={cart.length === 0}>
                        <Trash2 className="h-5 w-5" />
                    </Button>
                </header>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.map(item => (
                        <div key={item.id} className="flex items-center gap-4 bg-background p-3 rounded-lg border shadow-sm">
                            <div className="h-12 w-12 rounded bg-muted relative overflow-hidden flex-shrink-0">
                                {item.image_url && <Image src={`http://localhost:8000${item.image_url}`} alt="" fill className="object-cover" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-medium truncate">{item.name}</h4>
                                <div className="text-sm text-muted-foreground">
                                    ${Number(item.fixed_price || 0).toFixed(2)} x {item.cartQuantity}
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, -1); }}>-</Button>
                                <span className="w-8 text-center text-sm">{item.cartQuantity}</span>
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, 1); }}>+</Button>
                            </div>
                        </div>
                    ))}
                    {cart.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
                            <ShoppingCart className="h-12 w-12 opacity-20" />
                            <p>Cart is empty</p>
                        </div>
                    )}
                </div>

                <div className="p-6 bg-background border-t space-y-4 shadow-lg z-10">
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Tax (0%)</span>
                            <span>$0.00</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold border-t pt-2">
                            <span>Total</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>

                    <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
                        <DialogTrigger asChild>
                             <Button className="w-full" size="lg" disabled={cart.length === 0}>
                                Charge ${cartTotal.toFixed(2)}
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Confirm Payment</DialogTitle>
                                <DialogDescription>Select payment method to complete transaction.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div 
                                        className={`flex flex-col items-center justify-center gap-2 rounded-lg border p-4 cursor-pointer hover:bg-muted ${paymentMethod === 'cash' ? 'border-primary bg-muted' : ''}`}
                                        onClick={() => setPaymentMethod('cash')}
                                    >
                                        <Banknote className="h-8 w-8" />
                                        <span>Cash</span>
                                    </div>
                                    <div 
                                        className={`flex flex-col items-center justify-center gap-2 rounded-lg border p-4 cursor-pointer hover:bg-muted ${paymentMethod === 'card' ? 'border-primary bg-muted' : ''}`}
                                        onClick={() => setPaymentMethod('card')}
                                    >
                                        <CreditCard className="h-8 w-8" />
                                        <span>Card</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Amount Received</Label>
                                    <div className="text-3xl font-bold text-center py-4">
                                        ${cartTotal.toFixed(2)}
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleCheckout} disabled={processing} className="w-full">
                                    {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Complete Payment
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </div>
    )
}
