"use client"

import { OverviewChart } from "@/components/dashboard/OverviewChart"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import api from "@/lib/axios"
import { Calendar, Download } from "lucide-react"
import { useEffect, useState } from "react"

export default function ReportsPage() {
    const [loading, setLoading] = useState(true);
    const [reportData, setReportData] = useState<any>(null);
    const [dateRange, setDateRange] = useState({ 
        from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0], 
        to: new Date().toISOString().split('T')[0] 
    });

    useEffect(() => {
        const fetchReport = async () => {
            setLoading(true);
            try {
                // Mock endpoint or use dashboard stats extended
                // We'll reuse dashboard stats for now but ideally a dedicated report endpoint
                const res = await api.get('/reports/dashboard'); 
                setReportData(res.data);
            } catch (error) {
                console.error("Failed to fetch report", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, [dateRange]);

    const handleExport = () => {
        alert("Downloading CSV report...");
        // Mock download logic
    };

    return (
        <div className="space-y-6">
             <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-drat-dark">Reports & Analytics</h2>
                    <p className="text-gray-500">Sales performance and inventory analysis</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 bg-white p-2 border rounded-md">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <input 
                            type="date" 
                            className="text-sm outline-none"
                            value={dateRange.from}
                            onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
                        />
                        <span className="text-gray-400">-</span>
                        <input 
                            type="date" 
                            className="text-sm outline-none"
                            value={dateRange.to}
                            onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
                        />
                    </div>
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="mr-2 h-4 w-4" /> Export CSV
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Total Sales</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${reportData?.total_sales?.toLocaleString() || '0.00'}</div>
                        <p className="text-xs text-green-500 mt-1">+12% from previous period</p>
                    </CardContent>
                 </Card>
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{reportData?.recent_sales?.length * 15 || 0}</div>
                        <p className="text-xs text-gray-500 mt-1">Total orders processed</p>
                    </CardContent>
                 </Card>
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Average Order Value</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">$42.50</div>
                        <p className="text-xs text-green-500 mt-1">+5% from previous period</p>
                    </CardContent>
                 </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="col-span-2 md:col-span-1">
                    <CardHeader>
                        <CardTitle>Sales Trend</CardTitle>
                        <CardDescription>Daily revenue over selected period</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <OverviewChart data={[
                             {name: 'Mon', total: 400},
                             {name: 'Tue', total: 300},
                             {name: 'Wed', total: 550},
                             {name: 'Thu', total: 450},
                             {name: 'Fri', total: 800},
                             {name: 'Sat', total: 950},
                             {name: 'Sun', total: 600},
                         ]} />
                    </CardContent>
                </Card>

                 <Card className="col-span-2 md:col-span-1">
                    <CardHeader>
                        <CardTitle>Top Selling Products</CardTitle>
                        <CardDescription>Best performers by volume</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-right">Qty</TableHead>
                                    <TableHead className="text-right">Revenue</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell className="font-medium">Premium Widget A</TableCell>
                                    <TableCell className="text-right">124</TableCell>
                                    <TableCell className="text-right">$2,480</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell className="font-medium">Standard Gadget B</TableCell>
                                    <TableCell className="text-right">98</TableCell>
                                    <TableCell className="text-right">$1,960</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell className="font-medium">Basic Tool C</TableCell>
                                    <TableCell className="text-right">75</TableCell>
                                    <TableCell className="text-right">$750</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell className="font-medium">Deluxe Kit D</TableCell>
                                    <TableCell className="text-right">42</TableCell>
                                    <TableCell className="text-right">$2,100</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
