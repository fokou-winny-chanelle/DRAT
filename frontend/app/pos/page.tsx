"use client"

import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { useAuth } from "@/context/AuthContext"
import { CartProvider, useCart } from "@/context/CartContext"
import api from "@/lib/axios"
import { CreditCard, LogOut, Minus, Plus, Search } from "lucide-react"
import { useEffect, useState } from "react"

function POSContent() {
    const { user, logout } = useAuth();
    const { cart, addToCart, removeFromCart, updateQuantity, clearCart, total } = useCart();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [prodRes, catRes] = await Promise.all([
                    api.get('/products'),
                    api.get('/categories')
                ]);
                setProducts(prodRes.data);
                setCategories(catRes.data);
            } catch (error) {
                console.error("Failed to fetch POS data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredProducts = products.filter((p: any) => 
        (selectedCategory === 'all' || p.category_id === parseInt(selectedCategory)) &&
        (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.includes(searchTerm))
    );

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setProcessing(true);
        try {
            await api.post('/sales', {
                store_id: user?.location_id,
                items: cart.map(item => ({
                    product_id: item.product_id,
                    quantity: item.quantity
                })),
                payment_method: 'cash' // Hardcoded for simplified POS v1
            });
            alert('Sale completed successfully!');
            clearCart();
        } catch (error: any) {
            alert('Checkout failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            {/* Left Side: Products */}
            <div className="flex-1 flex flex-col p-4 gap-4">
                <header className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm">
                    <div>
                        <h1 className="text-xl font-bold text-drat-dark">POS Terminal</h1>
                        <p className="text-sm text-gray-500">Store: {user?.location_id || 'Main'}</p>
                    </div>
                    <div className="flex items-center gap-4">
                         <div className="relative w-64">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                            <Input 
                                placeholder="Search products..." 
                                className="pl-9"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Button variant="ghost" onClick={logout} className="text-red-500"><LogOut className="w-4 h-4" /></Button>
                    </div>
                </header>

                <div className="flex gap-2 overflow-x-auto pb-2">
                    <Button 
                        variant={selectedCategory === 'all' ? 'default' : 'outline'} 
                        onClick={() => setSelectedCategory('all')}
                        className="whitespace-nowrap"
                    >
                        All Items
                    </Button>
                    {categories.map((cat: any) => (
                        <Button 
                            key={cat.id} 
                            variant={selectedCategory === String(cat.id) ? 'default' : 'outline'} 
                            onClick={() => setSelectedCategory(String(cat.id))}
                            className="whitespace-nowrap"
                        >
                            {cat.name}
                        </Button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto grid grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
                    {loading ? <div className="col-span-full text-center p-10">Loading catalog...</div> : 
                     filteredProducts.map((product: any) => (
                        <Card 
                            key={product.id} 
                            className="p-4 cursor-pointer hover:border-drat-red transition-colors flex flex-col justify-between"
                            onClick={() => addToCart(product)}
                        >
                            <div className="h-24 bg-gray-100 rounded-md mb-2 flex items-center justify-center text-gray-400">
                                {/* Placeholder Image */}
                                <span className="text-xs">No Image</span>
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
                                <p className="text-xs text-gray-500 mb-1">{product.sku}</p>
                                <div className="flex items-center justify-between mt-2">
                                    <span className="font-bold text-drat-red">${product.fixed_price || product.minimum_price || product.cost_price}</span>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${product.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {product.status ? 'Stock' : 'Unavail'}
                                    </span>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Right Side: Cart */}
            <div className="w-96 bg-white border-l shadow-xl flex flex-col h-full">
                <div className="p-4 border-b">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5" /> Current Order
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2">
                            <ShoppingCart className="w-12 h-12 opacity-20" />
                            <p>Cart is empty</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.product_id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                                <div className="flex-1">
                                    <p className="font-medium text-sm line-clamp-1">{item.name}</p>
                                    <p className="text-xs text-gray-500">${item.price.toFixed(2)} x {item.quantity}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        className="p-1 rounded-full bg-white border hover:bg-gray-100"
                                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                                    >
                                        <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                                    <button 
                                        className="p-1 rounded-full bg-white border hover:bg-gray-100"
                                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                                    >
                                        <Plus className="w-3 h-3" />
                                    </button>
                                </div>
                                <div className="text-right ml-3">
                                    <p className="font-bold text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                                    <button onClick={() => removeFromCart(item.product_id)} className="text-xs text-red-400 hover:text-red-600">
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 bg-gray-50 border-t space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Subtotal</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Tax (0%)</span>
                            <span>$0.00</span>
                        </div>
                        <div className="flex justify-between font-bold text-xl pt-2 border-t">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>

                    <Button 
                        className="w-full h-12 text-lg bg-drat-gold hover:bg-amber-600 text-drat-dark font-bold"
                        disabled={cart.length === 0 || processing}
                        onClick={handleCheckout}
                    >
                        {processing ? 'Processing...' : (
                            <>
                                <CreditCard className="mr-2" /> Checkout
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default function POSPage() {
    return (
        <CartProvider>
            <POSContent />
        </CartProvider>
    )
}
