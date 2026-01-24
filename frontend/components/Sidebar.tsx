"use client"

import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import {
    ArrowLeftRight,
    Factory,
    FileText,
    LayoutDashboard,
    LogOut,
    Package,
    ShoppingCart,
    Truck,
    Users
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from './ui/Button';

export function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    
    // Determine links based on role
    const getLinks = () => {
        const role = user?.role?.name;
        
        const common = [
            { href: '/dashboard/profile', label: 'Profile', icon: Users },
        ];

        if (role === 'super_admin') {
            return [
                { href: '/dashboard/admin', label: 'Dashboard', icon: LayoutDashboard },
                { href: '/dashboard/products', label: 'Products', icon: Package },
                { href: '/dashboard/inventory', label: 'Inventory', icon: Package },
                { href: '/dashboard/sales', label: 'Sales', icon: ShoppingCart },
                { href: '/dashboard/procurement', label: 'Procurement', icon: Truck },
                { href: '/dashboard/transfers', label: 'Transfers', icon: ArrowLeftRight },
                { href: '/dashboard/production', label: 'Production', icon: Factory },
                { href: '/dashboard/reports', label: 'Reports', icon: FileText },
                { href: '/dashboard/users', label: 'Users', icon: Users },
                // ...common
            ];
        }
        
        if (role === 'store_manager') {
            return [
                { href: '/dashboard/store', label: 'Dashboard', icon: LayoutDashboard },
                { href: '/dashboard/inventory', label: 'My Inventory', icon: Package },
                { href: '/dashboard/sales', label: 'Sales', icon: ShoppingCart }, // View only?
                { href: '/dashboard/transfers', label: 'Transfers', icon: ArrowLeftRight },
                { href: '/dashboard/procurement', label: 'Procurement', icon: Truck }, // Request PO?
            ];
        }

        if (role === 'cashier') {
            return [
                { href: '/pos', label: 'POS Terminal', icon: ShoppingCart },
                { href: '/dashboard/sales', label: 'My Sales', icon: FileText },
            ];
        }

        return common;
    };

    const links = getLinks();

    return (
        <div className="flex flex-col h-full w-64 bg-drat-dark text-white border-r border-gray-800">
            <div className="p-6">
                <h1 className="text-2xl font-bold text-drat-gold tracking-tight">DRAT<span className="text-white">STOCK</span></h1>
                <p className="text-xs text-gray-400 mt-1">Enterprise Management</p>
            </div>
            
            <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                        <Link 
                            key={link.href} 
                            href={link.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium",
                                isActive 
                                    ? "bg-drat-red text-white" 
                                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                            )}
                        >
                            <Icon size={18} />
                            {link.label}
                        </Link>
                    )
                })}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-3 px-3 py-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-drat-gold flex items-center justify-center text-drat-dark font-bold">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 truncate capitalize">{user?.role?.name?.replace('_', ' ')}</p>
                    </div>
                </div>
                <Button 
                    variant="ghost" 
                    className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
                    onClick={logout}
                >
                    <LogOut size={18} className="mr-2" />
                    Logout
                </Button>
            </div>
        </div>
    );
}
