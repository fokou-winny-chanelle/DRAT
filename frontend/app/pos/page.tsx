"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/card"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/Input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Category, categoryService } from "@/services/categoryService"
import { Product, productService } from "@/services/productService"
import { salesService } from "@/services/salesService"
import { Banknote, CreditCard, Minus, Plus, Search, ShoppingCart, Trash } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

interface CartItem extends Product {
    cartQuantity: number;
}

export default function POSPage() {
    const router = useRouter()
    const [products, setProducts] = useState<Product[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [cart, setCart] = useState<CartItem[]>([])
    const [search, setSearch] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [checkoutOpen, setCheckoutOpen] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash')

    useEffect(() => {
        const loadData = async () => {
            try {
                const [prodRes, catRes] = await Promise.all([
                    productService.getAll({ page: 1 }), // Needs infinite scroll ideally
                    categoryService.getAll()
                ])
                setProducts(Array.isArray(prodRes) ? prodRes : prodRes.data || [])
                setCategories(catRes)
            } catch (error) {
                console.error(error)
                toast.error("Failed to load POS data")
            }
        }
        loadData()
    }, [])

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
            return matchesSearch && matchesCategory;
        })
    }, [products, search, selectedCategory])

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item)
            }
            return [...prev, { ...product, cartQuantity: 1 }]
        })
    }

    const updateQuantity = (productId: number, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                const newQty = Math.max(0, item.cartQuantity + delta);
                return { ...item, cartQuantity: newQty }
            }
            return item
        }).filter(item => item.cartQuantity > 0))
    }

    const removeFromCart = (productId: number) => {
        setCart(prev => prev.filter(item => item.id !== productId))
    }

    const clearCart = () => setCart([])

    const grandTotal = cart.reduce((acc, item) => {
        const price = item.pricing_type === 'fixed' ? Number(item.fixed_price) : Number(item.cost_price); // Fallback logic
        return acc + (price * item.cartQuantity);
    }, 0)

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setIsLoading(true);
        try {
            await salesService.create({
                items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.cartQuantity,
                    unit_price: item.pricing_type === 'fixed' ? Number(item.fixed_price) : Number(item.cost_price)
                })),
                payment_method: paymentMethod,
                total_amount: grandTotal
            })
            toast.success("Sale completed successfully")
            setCart([])
            setCheckoutOpen(false)
        } catch (error) {
            console.error(error)
            toast.error("Checkout failed")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex h-full w-full overflow-hidden">
            {/* Left: Product Grid */}
            <div className="flex-1 flex flex-col border-r bg-muted/10">
                {/* Header */}
                <div className="p-4 border-b bg-background flex items-center justify-between gap-4">
                     <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            type="search" 
                            placeholder="Search products..." 
                            className="pl-8" 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                     <Button variant="outline" onClick={() => router.push('/dashboard')}>Exit POS</Button>
                </div>

                {/* Categories */}
                <div className="p-4 bg-background border-b overflow-x-auto whitespace-nowrap scrollbar-hide">
                    <div className="flex gap-2">
                        <Button 
                            variant={selectedCategory === null ? "default" : "outline"} 
                            size="sm" 
                            onClick={() => setSelectedCategory(null)}
                            className="rounded-full"
                        >
                            All Items
                        </Button>
                        {categories.map(cat => (
                            <Button 
                                key={cat.id} 
                                variant={selectedCategory === cat.id ? "default" : "outline"} 
                                size="sm" 
                                onClick={() => setSelectedCategory(cat.id)}
                                className="rounded-full"
                            >
                                {cat.name}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <ScrollArea className="flex-1 p-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredProducts.map(product => (
                            <Card 
                                key={product.id} 
                                className="cursor-pointer hover:border-primary transition-all active:scale-95 flex flex-col overflow-hidden"
                                onClick={() => addToCart(product)}
                            >
                                <div className="aspect-square bg-muted relative">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-muted-foreground bg-secondary/50">
                                            <span className="text-2xl font-bold opacity-20">{product.name.charAt(0)}</span>
                                        </div>
                                    )}
                                    <Badge className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm">
                                        {product.stock_quantity ?? 0}
                                    </Badge>
                                </div>
                                <div className="p-3 flex flex-col flex-1 gap-1">
                                    <h4 className="font-medium text-sm line-clamp-2 leading-tight">{product.name}</h4>
                                    <div className="mt-auto flex items-center justify-between text-sm">
                                        <span className="font-bold text-primary">
                                            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(product.fixed_price) || 0)}
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </div>

            {/* Right: Cart */}
            <div className="w-[400px] flex flex-col bg-background h-full shadow-2xl z-10">
                <div className="p-4 border-b flex items-center justify-between">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5" /> Current Order
                    </h2>
                    <Button variant="ghost" size="icon" onClick={clearCart} disabled={cart.length === 0} className="text-destructive hover:bg-destructive/10">
                        <Trash className="h-4 w-4" />
                    </Button>
                </div>

                <ScrollArea className="flex-1 p-4">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                            <ShoppingCart className="h-12 w-12 mb-2" />
                            <p>Cart is empty</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {cart.map(item => (
                                <div key={item.id} className="flex gap-4 items-center bg-card p-3 rounded-lg border shadow-sm">
                                    <div className="h-12 w-12 rounded bg-muted flex-shrink-0 overflow-hidden">
                                        {item.image_url && <img src={item.image_url} className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium truncate text-sm">{item.name}</h4>
                                        <div className="text-xs text-muted-foreground">
                                             {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(item.fixed_price) || 0)}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.id, -1)}>
                                            <Minus className="h-3 w-3" />
                                        </Button>
                                        <span className="w-6 text-center text-sm font-medium">{item.cartQuantity}</span>
                                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.id, 1)}>
                                            <Plus className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>

                <div className="p-4 border-t bg-muted/10 space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Subtotal</span>
                            <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(grandTotal)}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                            <span>Tax (0%)</span>
                            <span>$0.00</span>
                        </div>
                         <div className="flex justify-between text-xl font-bold border-t pt-2 mt-2">
                            <span>Total</span>
                            <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(grandTotal)}</span>
                        </div>
                    </div>

                    <Button 
                        size="lg" 
                        className="w-full text-lg h-12" 
                        disabled={cart.length === 0}
                        onClick={() => setCheckoutOpen(true)}
                    >
                        Checkout
                    </Button>
                </div>
            </div>

             <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Complete Payment</DialogTitle>
                        <DialogDescription>
                            Total Amount Due: <span className="font-bold text-foreground">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(grandTotal)}</span>
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="grid grid-cols-3 gap-4 py-4">
                        <Button 
                            variant={paymentMethod === 'cash' ? 'default' : 'outline'} 
                            className="h-20 flex-col gap-2"
                            onClick={() => setPaymentMethod('cash')}
                        >
                            <Banknote className="h-6 w-6" />
                            Cash
                        </Button>
                         <Button 
                            variant={paymentMethod === 'card' ? 'default' : 'outline'} 
                            className="h-20 flex-col gap-2"
                            onClick={() => setPaymentMethod('card')}
                        >
                            <CreditCard className="h-6 w-6" />
                            Card
                        </Button>
                         <Button 
                            variant={paymentMethod === 'transfer' ? 'default' : 'outline'} 
                            className="h-20 flex-col gap-2"
                            onClick={() => setPaymentMethod('transfer')}
                        >
                            <CreditCard className="h-6 w-6" />
                            Transfer
                        </Button>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setCheckoutOpen(false)}>Cancel</Button>
                        <Button onClick={handleCheckout} disabled={isLoading}>
                            {isLoading ? "Processing..." : "Confirm Payment"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
