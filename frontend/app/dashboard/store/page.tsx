"use client"

import { OverviewChart } from "@/components/dashboard/OverviewChart"
import { StatsCard } from "@/components/dashboard/StatsCard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { useAuth } from "@/context/AuthContext"
import api from "@/lib/axios"
import { AlertTriangle, DollarSign, Package, ShoppingCart } from "lucide-react"
import { useEffect, useState } from "react"

export default function StoreManagerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total_sales: 0,
    active_pos: 0,
    low_stock_items: 0,
    recent_sales: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, this would be /reports/store-dashboard or parameters
    // For now we use the same endpoint
    const fetchStats = async () => {
        try {
            const res = await api.get('/reports/dashboard');
            setStats(res.data);
        } catch (error) {
            console.error("Failed to fetch dashboard stats", error);
        } finally {
            setLoading(false);
        }
    };

    fetchStats();
  }, []);

  if (loading) return <div>Loading store dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-drat-dark">Store Dashboard</h2>
        <div className="flex items-center space-x-2">
           <span className="text-sm font-medium text-drat-red bg-red-100 px-3 py-1 rounded-full">
               {user?.location_id ? `Store #${user.location_id}` : 'Main Store'}
           </span>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
            title="Store Revenue" 
            value={`$${stats.total_sales.toLocaleString()}`} 
            icon={DollarSign}
            description="This month"
        />
        <StatsCard 
            title="Inventory Status" 
            value={stats.low_stock_items > 0 ? "Attention" : "Good"} 
            icon={AlertTriangle}
            description={`${stats.low_stock_items} items low on stock`}
            delta={stats.low_stock_items > 0 ? "- Action Required" : ""}
        />
        <StatsCard 
            title="Active Requests" 
            value={stats.active_pos} 
            icon={ShoppingCart}
            description="Pending procurement"
        />
        <StatsCard 
            title="Total Products" 
            value="1,204" 
            icon={Package}
            description="SKUs in stock"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-1">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Sales Performance</CardTitle>
            <CardDescription>Daily store revenue.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <OverviewChart />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
