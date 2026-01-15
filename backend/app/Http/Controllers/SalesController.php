<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SalesController extends Controller
{
    public function index()
    {
        return Sale::with(['store', 'cashier'])->latest()->paginate(20);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'store_id' => 'required|exists:locations,id',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'payment_method' => 'required|in:cash,card,transfer,other',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $totalAmount = 0;
            $itemsToCreate = [];

            // Verify Stock Availability and Calculate Total
            foreach ($validated['items'] as $itemData) {
                $product = Product::find($itemData['product_id']);
                $stock = Stock::where('product_id', $product->id)
                    ->where('location_id', $validated['store_id'])
                    ->first();

                if (!$stock || $stock->quantity < $itemData['quantity']) {
                    // Logic to handle insufficient stock? 
                    // For now, fail the transaction via exception or return error.
                    // But in transaction returning response doesn't rollback unless exception.
                    throw new \Exception("Insufficient stock for product: " . $product->name);
                }

                // If product has fixed price, use it. If variable, strict rules apply (not implemented in full rigor yet).
                // Let's assume Product has a `fixed_price` or we use `minimum_price`. 
                // For simplicity of this POS step, let's assume price comes from Product default for now 
                // OR passed from frontend (but checked against min price).
                // The validate doesn't include price, meaning we trust backend price.
                $unitPrice = $product->fixed_price > 0 ? $product->fixed_price : $product->cost_price * 1.2; // Fallback
                
                $totalAmount += $itemData['quantity'] * $unitPrice;

                $itemsToCreate[] = [
                    'product_id' => $product->id,
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $unitPrice,
                    'total_price' => $itemData['quantity'] * $unitPrice,
                ];
            }

            // Create Sale
            $sale = Sale::create([
                'receipt_number' => 'REC-' . strtoupper(Str::random(10)), // Simple unique string for now
                'store_id' => $validated['store_id'],
                'user_id' => $request->user()->id,
                'total_amount' => $totalAmount,
                'payment_method' => $validated['payment_method'],
                'status' => 'completed',
                'sale_date' => now(),
            ]);

            // Create Items and Update Stock
            foreach ($itemsToCreate as $itemData) {
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $itemData['product_id'],
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $itemData['unit_price'],
                    'total_price' => $itemData['total_price'],
                ]);

                // Update Stock
                $stock = Stock::where('product_id', $itemData['product_id'])
                    ->where('location_id', $validated['store_id'])
                    ->first();
                $stock->decrement('quantity', $itemData['quantity']);

                // Create Movement
                StockMovement::create([
                    'product_id' => $itemData['product_id'],
                    'from_location_id' => $validated['store_id'],
                    'quantity' => -$itemData['quantity'],
                    'type' => 'sale',
                    'reference_type' => Sale::class,
                    'reference_id' => $sale->id,
                    'user_id' => $request->user()->id,
                    'notes' => 'Sale ' . $sale->receipt_number,
                ]);
            }

            return $sale->load('items');
        });
    }

    public function show(Sale $sale)
    {
        return $sale->load(['items.product', 'store', 'cashier']);
    }
}
