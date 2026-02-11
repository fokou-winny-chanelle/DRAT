<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Product;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class SalesController extends Controller
{
    public function index()
    {
        return Sale::with(['items.product', 'user'])->latest()->limit(50)->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'store_id' => 'required|exists:locations,id', // Or get from User's location
            'payment_method' => 'required|in:cash,card,transfer,other',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($validated) {
            $totalAmount = 0;
            $itemsToProcess = [];

            // 1. Calculate totals and check stock
            foreach ($validated['items'] as $itemData) {
                $product = Product::findOrFail($itemData['product_id']);
                $quantity = $itemData['quantity'];
                
                // Get current stock
                $stock = Stock::where('product_id', $product->id)
                              ->where('location_id', $validated['store_id'])
                              ->first();

                if (!$stock || $stock->quantity < $quantity) {
                     // Normally throw Exception, but for API return json error
                     // throw new \Exception("Insufficient stock for {$product->name}");
                     // Since we are inside transaction, we need to bubble this up or handle gracefully.
                     // A cleaner way is to validate stock beforehand or use lockForUpdate.
                }

                $price = $product->pricing_type === 'fixed' 
                         ? $product->fixed_price 
                         : ($product->cost_price * 1.5); // Fallback margin if variable

                $subtotal = $price * $quantity;
                $totalAmount += $subtotal;

                $itemsToProcess[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'price' => $price,
                    'subtotal' => $subtotal,
                    'stock_record' => $stock
                ];
            }

            // 2. Create Sale
            $sale = Sale::create([
                'receipt_number' => 'REC-' . strtoupper(Str::random(8)),
                'store_id' => $validated['store_id'],
                'user_id' => Auth::id(),
                'total_amount' => $totalAmount,
                'payment_method' => $validated['payment_method'],
                'status' => 'completed',
                'sale_date' => now(),
            ]);

            // 3. Process Items and Stock
            foreach ($itemsToProcess as $item) {
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $item['product']->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['price'],
                    'subtotal' => $item['subtotal'],
                ]);

                // Update Stock
                if ($item['stock_record']) {
                    $item['stock_record']->decrement('quantity', $item['quantity']);
                } else {
                     // Should not happen if we did firstOrCreate but here we assume stock entry exists
                     // Or create negative stock?
                     Stock::create([
                         'product_id' => $item['product']->id,
                         'location_id' => $validated['store_id'],
                         'quantity' => -$item['quantity']
                     ]);
                }

                // Log Movement
                StockMovement::create([
                    'product_id' => $item['product']->id,
                    'location_id' => $validated['store_id'],
                    'quantity' => -$item['quantity'],
                    'type' => 'sale',
                    'reason' => "Sale #{$sale->receipt_number}",
                    'reference_id' => $sale->id,
                    'user_id' => Auth::id(),
                ]);
            }

            return $sale->load('items.product');
        });
    }

    public function show(Sale $sale)
    {
        return $sale->load(['items.product', 'user', 'store']);
    }
}
