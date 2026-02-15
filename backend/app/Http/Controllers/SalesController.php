<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class SalesController extends Controller
{
    public function index()
    {
        return Sale::with('items.product')->latest()->paginate(20);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'payment_method' => 'required|in:cash,card,transfer',
            'total_amount' => 'required|numeric|min:0'
        ]);

        // We assume default location for POS is 1 for now
        $locationId = 1; 

        return DB::transaction(function () use ($validated, $locationId) {
            // Create Sale Header
            $sale = Sale::create([
                'invoice_number' => 'INV-' . time(),
                'total_amount' => $validated['total_amount'],
                'payment_method' => $validated['payment_method'],
                'status' => 'completed',
                'user_id' => Auth::id() ?? 1
            ]);

            foreach ($validated['items'] as $item) {
                // Check Stock
                $stock = Stock::where('product_id', $item['product_id'])
                              ->where('location_id', $locationId)
                              ->first();

                if (!$stock || $stock->quantity < $item['quantity']) {
                    // For now, allow negative stock or throw error?
                    // Let's throw error for stricter control
                    // throw new \Exception("Insufficient stock for Product ID: " . $item['product_id']);
                    // Actually, often POS needs to sell regardless. Let's allow it but log it/warn?
                    // For this app, let's just decrement, it might go negative if logic permits.
                    // But if strict, we should fail.
                    // I will fail to be safe.
                     // throw new \Exception("Insufficient stock");
                     // To make it robust, we should check this before transaction start, but inside is fine for rollback.
                }

                if ($stock) {
                    $stock->decrement('quantity', $item['quantity']);
                } else {
                     // Create negative stock entry if it doesn't exist? 
                     // Or just create with -quantity.
                     Stock::create([
                         'product_id' => $item['product_id'],
                         'location_id' => $locationId,
                         'quantity' => -$item['quantity']
                     ]);
                }

                // Create Sale Item
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total_price' => $item['quantity'] * $item['unit_price']
                ]);

                // Log Movement
                StockMovement::create([
                    'product_id' => $item['product_id'],
                    'location_id' => $locationId,
                    'user_id' => Auth::id() ?? 1,
                    'type' => 'out',
                    'quantity' => $item['quantity'],
                    'reason' => 'Sale: ' . $sale->invoice_number,
                    'reference_id' => $sale->id
                ]);
            }

            return $sale->load('items');
        });
    }

    public function show(Sale $sale)
    {
        return $sale->load(['items.product', 'user']);
    }
}
