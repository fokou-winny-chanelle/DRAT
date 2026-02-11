<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\Stock;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function dashboardStats()
    {
        $today = Carbon::today();
        
        $salesToday = Sale::whereDate('sale_date', $today)->sum('total_amount');
        $lowStockCount = Product::get()->filter(function($p) {
            return $p->stock <= $p->alert_threshold;
        })->count();
        
        // This week sales
        $salesWeek = Sale::whereBetween('sale_date', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()])
                        ->select(DB::raw('DATE(sale_date) as date'), DB::raw('SUM(total_amount) as total'))
                        ->groupBy('date')
                        ->get();

        return compact('salesToday', 'lowStockCount', 'salesWeek');
    }
}
