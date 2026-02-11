<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class StockController extends Controller
{
    public function index()
    {
        // Return products with their stock breakdown by location
        return Product::with(['category', 'stocks.location'])->get()->map(function ($product) {
            $product->total_stock = $product->stocks->sum('quantity');
            return $product;
        });
    }

    public function movements()
    {
        return StockMovement::with(['product', 'location', 'user'])->latest()->limit(100)->get();
    }

    public function adjustment(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'location_id' => 'required|exists:locations,id',
            'quantity' => 'required|integer', // Can be negative for removal
            'reason' => 'required|string',
            'type' => 'required|in:adjustment,loss,return',
        ]);

        return DB::transaction(function () use ($validated) {
            $stock = Stock::firstOrCreate(
                ['product_id' => $validated['product_id'], 'location_id' => $validated['location_id']],
                ['quantity' => 0]
            );

            $stock->quantity += $validated['quantity'];
            
            // Prevent negative stock? Optional.
            if ($stock->quantity < 0) {
                 // return response()->json(['message' => 'Insufficient stock'], 400);
            }
            
            $stock->save();

            StockMovement::create([
                'product_id' => $validated['product_id'],
                'location_id' => $validated['location_id'],
                'quantity' => $validated['quantity'],
                'type' => $validated['type'],
                'reason' => $validated['reason'],
                'user_id' => Auth::id(),
            ]);

            return $stock->load('product');
        });
    }
}
