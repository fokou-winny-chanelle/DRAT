"use client"

import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { ArrowLeft, Save } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function NewUserPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role_id: '',
        location_id: ''
    });

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // await api.post('/users', formData);
            // Mock success
            setTimeout(() => {
                alert('User created (Mock)');
                router.push('/dashboard/users');
            }, 500);
        } catch (error: any) {
            alert('Failed to create user: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/users">
                    <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
                </Link>
                <h2 className="text-2xl font-bold tracking-tight text-drat-dark">Add New User</h2>
            </div>

            <Card>
                <CardHeader><CardTitle>User Details</CardTitle></CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Full Name</label>
                            <Input required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Email Address</label>
                            <Input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Password</label>
                            <Input required type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Role</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    required
                                    value={formData.role_id}
                                    onChange={(e) => setFormData({...formData, role_id: e.target.value})}
                                >
                                    <option value="">Select Role</option>
                                    <option value="1">Super Admin</option>
                                    <option value="2">Store Manager</option>
                                    <option value="3">Cashier</option>
                                    <option value="4">Production</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Location</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.location_id}
                                    onChange={(e) => setFormData({...formData, location_id: e.target.value})}
                                >
                                    <option value="">None (HQ)</option>
                                    <option value="1">Store 1</option>
                                    <option value="2">Main Warehouse</option>
                                    <option value="3">Production Zone</option>
                                </select>
                            </div>
                        </div>
                        <div className="pt-4">
                            <Button type="submit" className="w-full bg-drat-gold text-drat-dark font-bold hover:bg-amber-500" disabled={loading}>
                                <Save className="mr-2 h-4 w-4" /> Create User
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
