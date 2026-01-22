"use client"

import { OverviewChart } from "@/components/dashboard/OverviewChart"
import { StatsCard } from "@/components/dashboard/StatsCard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { useAuth } from "@/context/AuthContext"
import api from "@/lib/axios"
import { Activity, CreditCard, DollarSign, Package } from "lucide-react"
import { useEffect, useState } from "react"

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total_sales: 0,
    active_pos: 0,
    low_stock_items: 0,
    recent_sales: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-drat-dark">Dashboard</h2>
        <div className="flex items-center space-x-2">
          {/* Calendar Date? */}
          <span className="text-sm text-gray-500">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
            title="Total Revenue" 
            value={`$${stats.total_sales.toLocaleString()}`} 
            icon={DollarSign}
            description="Lifetime revenue"
            delta="+20.1% from last month" 
        />
        <StatsCard 
            title="Active Orders" 
            value={stats.active_pos} 
            icon={CreditCard}
            description="Pending purchase orders"
        />
        <StatsCard 
            title="Low Stock Items" 
            value={stats.low_stock_items} 
            icon={Package}
            description="Requires attention"
            delta={stats.low_stock_items > 0 ? "Warning" : "Good"}
        />
        <StatsCard 
            title="System Active" 
            value="Online" 
            icon={Activity}
            description="All systems operational"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
            <CardDescription>Monthly revenue performance.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <OverviewChart />
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>
              Latest transactions across all stores.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
                {stats.recent_sales.map((sale: any) => (
                    <div key={sale.id} className="flex items-center">
                        <div className="space-y-1">
                            <p className="text-sm font-medium leading-none">Receipt #{sale.receipt_number}</p>
                            <p className="text-xs text-muted-foreground">{new Date(sale.sale_date).toLocaleDateString()}</p>
                        </div>
                        <div className="ml-auto font-medium">+${parseFloat(sale.total_amount).toFixed(2)}</div>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
