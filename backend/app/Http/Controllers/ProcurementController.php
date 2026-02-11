<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProcurementController extends Controller
{
    public function index()
    {
        return PurchaseOrder::with(['supplier', 'items.product'])->latest()->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'expected_date' => 'nullable|date',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_cost' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated) {
            $totalAmount = collect($validated['items'])->sum(function ($item) {
                return $item['quantity'] * $item['unit_cost'];
            });

            $po = PurchaseOrder::create([
                'supplier_id' => $validated['supplier_id'],
                'status' => 'pending',
                'order_date' => now(),
                'expected_date' => $validated['expected_date'] ?? null,
                'total_amount' => $totalAmount,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                $po->items()->create([
                    'product_id' => $item['product_id'],
                    'quantity_ordered' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                    'quantity_received' => 0,
                ]);
            }

            return $po->load(['supplier', 'items.product']);
        });
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        return $purchaseOrder->load(['supplier', 'items.product']);
    }

    public function receive(Request $request, PurchaseOrder $purchaseOrder)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|exists:purchase_order_items,id',
            'items.*.received_now' => 'required|integer|min:0',
        ]);

        return DB::transaction(function () use ($purchaseOrder, $validated) {
            foreach ($validated['items'] as $receivedItem) {
                $item = $purchaseOrder->items()->find($receivedItem['id']);
                
                if ($item) {
                    $item->quantity_received += $receivedItem['received_now'];
                    $item->save();

                    // Increase Stock
                    $product = $item->product;
                    $product->stock += $receivedItem['received_now'];
                    $product->save();
                    
                    // Log Movement? Ideally yes (omitted for brevity but crucial for real production)
                }
            }

            // Check if fully received
            $allReceived = $purchaseOrder->items->every(function ($item) {
                return $item->quantity_received >= $item->quantity_ordered;
            });

            if ($allReceived) {
                $purchaseOrder->status = 'completed';
            } else {
                $purchaseOrder->status = 'partial';
            }
            $purchaseOrder->save();

            return $purchaseOrder->load(['supplier', 'items.product']);
        });
    }
}
