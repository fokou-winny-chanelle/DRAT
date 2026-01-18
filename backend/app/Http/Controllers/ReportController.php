<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\PurchaseOrder;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function dashboard(Request $request)
    {
        // Simple aggregate stats
        $totalSales = Sale::where('status', 'completed')->sum('total_amount');
        $totalPO = PurchaseOrder::where('status', 'ordered')->count();
        $lowStock = Stock::where('quantity', '<', 10)->count(); // Alert threshold

        return response()->json([
            'total_sales' => $totalSales,
            'active_pos' => $totalPO,
            'low_stock_items' => $lowStock,
            'recent_sales' => Sale::latest()->take(5)->get(),
        ]);
    }

    public function inventoryReport(Request $request)
    {
        return Stock::with(['product', 'location'])->paginate(50);
    }
}
