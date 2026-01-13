<?php

namespace App\Http\Controllers;

use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockController extends Controller
{
    public function index(Request $request)
    {
        $query = Stock::with(['product', 'location']);
        
        if ($request->has('location_id')) {
            $query->where('location_id', $request->location_id);
        }

        return $query->get();
    }

    public function movements(Request $request)
    {
        $query = StockMovement::with(['product', 'fromLocation', 'toLocation', 'user'])
            ->latest();

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        return $query->paginate(20);
    }

    public function adjustment(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'location_id' => 'required|exists:locations,id',
            'quantity' => 'required|integer', // Absolute quantity to set or relative change? Let's say Adjustment adds/subtracts.
            // Actually, for robust stock, usually we have 'Physical Count' (Set absolute) or 'Adjustment' (Add/Sub).
            // Let's implement 'Adjustment' as Add/Sub for now, or 'Set' if type is 'count'.
            'type' => 'required|in:adjustment,damage,return',
            'notes' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $stock = Stock::firstOrCreate(
                ['product_id' => $validated['product_id'], 'location_id' => $validated['location_id']],
                ['quantity' => 0]
            );

            // Create movement
            StockMovement::create([
                'product_id' => $validated['product_id'],
                'from_location_id' => ($validated['quantity'] < 0) ? $validated['location_id'] : null,
                'to_location_id' => ($validated['quantity'] > 0) ? $validated['location_id'] : null,
                'quantity' => $validated['quantity'],
                'type' => $validated['type'],
                'user_id' => $request->user()->id,
                'notes' => $validated['notes'],
            ]);

            // Update stock
            $stock->increment('quantity', $validated['quantity']);

            return $stock;
        });
    }
}
