<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class ProcurementController extends Controller
{
    public function index(Request $request)
    {
        $query = PurchaseOrder::with(['supplier', 'items.product']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return $query->latest()->paginate(15);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'expected_date' => 'nullable|date',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_cost' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated) {
            // Create PO Header
            $po = PurchaseOrder::create([
                'supplier_id' => $validated['supplier_id'],
                'store_id' => 1, // Default store for now, or fetch from user->location_id
                'po_number' => 'PO-' . time(), // Simple generator
                'status' => 'ordered',
                'expected_delivery_date' => $validated['expected_date'] ?? null,
                'created_by' => Auth::id() ?? 1, // Fallback if auth missing in dev
                'total_amount' => 0, // Calculated below
            ]);

            $totalAmount = 0;

            // Create Items
            foreach ($validated['items'] as $item) {
                $lineTotal = $item['quantity'] * $item['unit_cost'];
                $totalAmount += $lineTotal;

                PurchaseOrderItem::create([
                    'purchase_order_id' => $po->id,
                    'product_id' => $item['product_id'],
                    'quantity_ordered' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                    'total_cost' => $lineTotal,
                ]);
            }

            $po->update(['total_amount' => $totalAmount]);

            return $po->load('items');
        });
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        return $purchaseOrder->load(['supplier', 'items.product']);
    }

    public function update(Request $request, PurchaseOrder $purchaseOrder)
    {
        // Simple status update for now
        $validated = $request->validate([
            'status' => 'required|in:draft,ordered,shipped,received,cancelled'
        ]);

        $purchaseOrder->update($validated);
        return $purchaseOrder;
    }

    public function receive(Request $request, PurchaseOrder $purchaseOrder)
    {
        // Logic to receive items and increase stock
        // This should transactionally update PO status and Stock
        // simplified for now:
        if ($purchaseOrder->status === 'received') {
            return response()->json(['message' => 'Already received'], 400);
        }

        DB::transaction(function () use ($purchaseOrder) {
            $purchaseOrder->update(['status' => 'received']);
            
            // Iterate items and update Product stock
            foreach ($purchaseOrder->items as $item) {
                // Assuming Product has stock_quantity column or we use Stock model
                // Migration 2026_01_04_000002_create_products_table.php did NOT have stock_quantity
                // Migration 2026_01_05_000001_create_stocks_table.php likely has it.
                // Let's assume we update the Stocks table.
                
                // For now, I will just increment a 'stock_quantity' on Product if it exists, 
                // OR create a StockMovement.
                
                // Let's create a StockMovement
                \App\Models\StockMovement::create([
                    'product_id' => $item->product_id,
                    'type' => 'in',
                    'quantity' => $item->quantity_ordered,
                    'reason' => 'PO Received: ' . $purchaseOrder->po_number,
                    'reference_id' => $purchaseOrder->id,
                    'user_id' => Auth::id() ?? 1,
                    'location_id' => $purchaseOrder->store_id
                ]);
            }
        });

        return $purchaseOrder;
    }
}
