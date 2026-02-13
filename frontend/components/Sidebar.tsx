"use client"

import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/Button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useAuth } from "@/context/AuthContext"
import { cn } from "@/lib/utils"
import {
    BarChart3,
    Box,
    ChevronLeft,
    ChevronRight,
    Factory,
    LayoutDashboard,
    LogOut,
    Package,
    ShoppingBag,
    ShoppingCart,
    Truck,
    Users
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

export default function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const isSuperAdmin = user?.role?.name === 'super_admin';
    const isStoreManager = user?.role?.name === 'store_manager';
    const [collapsed, setCollapsed] = useState(false);

    const routes = [
        {
            label: "Dashboard",
            icon: LayoutDashboard,
            href: isSuperAdmin ? "/dashboard/admin" : "/dashboard/store",
            color: "text-sky-500",
        },
        {
            label: "Products",
            icon: Package,
            href: "/dashboard/products",
            color: "text-violet-500",
            visible: isSuperAdmin,
        },
        {
            label: "Inventory",
            icon: Box,
            href: "/dashboard/inventory",
            color: "text-pink-700",
        },
        {
            label: "POS System",
            icon: ShoppingCart,
            href: "/pos",
            color: "text-orange-700",
        },
        {
            label: "Procurement",
            icon: ShoppingBag,
            href: "/dashboard/procurement",
            color: "text-emerald-500",
            visible: isSuperAdmin,
        },
        {
            label: "Stock Transfers",
            icon: Truck,
            href: "/dashboard/transfers",
            color: "text-blue-700",
        },
        {
            label: "Production",
            icon: Factory,
            href: "/dashboard/production",
            color: "text-yellow-600",
        },
        {
            label: "Reports",
            icon: BarChart3,
            href: "/dashboard/reports",
            color: "text-green-700",
            visible: isSuperAdmin || isStoreManager,
        },
        {
            label: "Users",
            icon: Users,
            href: "/dashboard/users",
            color: "text-gray-500",
            visible: isSuperAdmin,
        },
    ];

    return (
        <TooltipProvider>
            <div className={cn(
                "relative flex h-full flex-col bg-card border-r transition-all duration-300", 
                collapsed ? "w-16" : "w-64"
            )}>
                {/* Toggle Button */}
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute -right-3 top-6 z-20 h-6 w-6 rounded-full border bg-background shadow-md"
                    onClick={() => setCollapsed(!collapsed)}
                >
                    {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
                </Button>

                {/* Header */}
                <div className="flex h-16 items-center px-4 border-b">
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <Box className={cn("h-8 w-8 text-primary transition-all", collapsed && "mx-auto")} />
                        {!collapsed && <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">DRAT</span>}
                    </Link>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto py-4">
                    <nav className="grid gap-1 px-2">
                        {routes.map((route) => {
                            // Skip hidden routes
                            if (route.visible === false) return null;

                            const isActive = pathname === route.href;

                            return collapsed ? (
                                <Tooltip key={route.href} delayDuration={0}>
                                    <TooltipTrigger asChild>
                                        <Link
                                            href={route.href}
                                            className={cn(
                                                "flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-muted hover:text-foreground",
                                                isActive && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                            )}
                                        >
                                            <route.icon className={cn("h-4 w-4", !isActive && route.color)} />
                                            <span className="sr-only">{route.label}</span>
                                        </Link>
                                    </TooltipTrigger>
                                    <TooltipContent side="right" className="flex items-center gap-4">
                                        {route.label}
                                    </TooltipContent>
                                </Tooltip>
                            ) : (
                                <Link
                                    key={route.href}
                                    href={route.href}
                                    className={cn(
                                        "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-all",
                                        isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                                    )}
                                >
                                    <route.icon className={cn("mr-2 h-4 w-4 transition-colors", !isActive && route.color)} />
                                    <span>{route.label}</span>
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                {/* Footer */}
                <div className="mt-auto border-t p-4">
                    <div className={cn("flex items-center gap-2", collapsed ? "justify-center flex-col" : "justify-between")}>
                         <ModeToggle />
                         {!collapsed && (
                             <div className="flex flex-col text-xs text-muted-foreground text-right">
                                 <span>{user?.name?.split(' ')[0]}</span>
                                 <span className="opacity-70 capitalize">{user?.role?.name?.replace('_', ' ')}</span>
                             </div>
                         )}
                         <Button variant="ghost" size="icon" onClick={logout} title="Logout">
                             <LogOut className="h-4 w-4 text-destructive" />
                         </Button>
                    </div>
                </div>
            </div>
        </TooltipProvider>
    )
}
