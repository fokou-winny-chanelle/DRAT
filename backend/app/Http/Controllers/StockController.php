<?php

namespace App\Http\Controllers;

use App\Models\Stock;
use App\Models\StockMovement;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class StockController extends Controller
{
    public function index(Request $request)
    {
        // Return aggregated stock by product
        // or detailed stock by location if requested
        
        $query = Stock::with(['product', 'location']);

        if ($request->has('location_id')) {
            $query->where('location_id', $request->location_id);
        }

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        return $query->paginate(15);
    }

    public function movements(Request $request)
    {
        $query = StockMovement::with(['product', 'location', 'user'])->latest();

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        return $query->paginate(20);
    }

    public function adjustment(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'type' => 'required|in:in,out', // 'in' adds, 'out' removes
            'quantity' => 'required|integer|min:1',
            'reason' => 'required|string',
            'location_id' => 'nullable|exists:locations,id'
        ]);

        $locationId = $validated['location_id'] ?? 1; // Default to main store or user's location

        return DB::transaction(function () use ($validated, $locationId) {
            $stock = Stock::firstOrCreate(
                ['product_id' => $validated['product_id'], 'location_id' => $locationId],
                ['quantity' => 0]
            );

            if ($validated['type'] === 'in') {
                $stock->increment('quantity', $validated['quantity']);
            } else {
                if ($stock->quantity < $validated['quantity']) {
                    return response()->json(['message' => 'Insufficient stock'], 400); 
                    // In some audits you might want to allow negative stock correction, but let's be strict for now
                }
                $stock->decrement('quantity', $validated['quantity']);
            }

            // Log movement
            StockMovement::create([
                'product_id' => $validated['product_id'],
                'location_id' => $locationId,
                'user_id' => Auth::id() ?? 1,
                'type' => $validated['type'] === 'in' ? 'audit' : 'audit', // mark as audit adjustment
                'quantity' => $validated['quantity'],
                'reason' => $validated['reason'],
                'reference_id' => null
            ]);

            return response()->json(['message' => 'Stock adjusted successfully', 'stock' => $stock]);
        });
    }
}
