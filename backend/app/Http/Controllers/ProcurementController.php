<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProcurementController extends Controller
{
    public function index()
    {
        return PurchaseOrder::with(['supplier', 'store', 'creator'])->latest()->paginate(20);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'store_id' => 'required|exists:locations,id',
            'po_number' => 'required|unique:purchase_orders,po_number',
            'expected_delivery_date' => 'nullable|date',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity_ordered' => 'required|integer|min:1',
            'items.*.unit_cost' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $totalAmount = 0;
            foreach ($validated['items'] as $item) {
                $totalAmount += $item['quantity_ordered'] * $item['unit_cost'];
            }

            $po = PurchaseOrder::create([
                'supplier_id' => $validated['supplier_id'],
                'store_id' => $validated['store_id'],
                'po_number' => $validated['po_number'],
                'status' => 'ordered',
                'total_amount' => $totalAmount,
                'created_by' => $request->user()->id,
                'notes' => $validated['notes'] ?? null,
                'expected_delivery_date' => $validated['expected_delivery_date'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                PurchaseOrderItem::create([
                    'purchase_order_id' => $po->id,
                    'product_id' => $item['product_id'],
                    'quantity_ordered' => $item['quantity_ordered'],
                    'unit_cost' => $item['unit_cost'],
                    'total_cost' => $item['quantity_ordered'] * $item['unit_cost'],
                ]);
            }

            return $po->load('items');
        });
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        return $purchaseOrder->load(['items.product', 'supplier', 'store', 'creator']);
    }

    public function receive(Request $request, PurchaseOrder $purchaseOrder)
    {
        if ($purchaseOrder->status === 'received' || $purchaseOrder->status === 'cancelled') {
            return response()->json(['message' => 'PO already processed'], 400);
        }

        $validated = $request->validate([
            'received_items' => 'required|array',
            'received_items.*.item_id' => 'required|exists:purchase_order_items,id', // PO Item ID
            'received_items.*.quantity' => 'required|integer|min:0',
        ]);

        return DB::transaction(function () use ($validated, $purchaseOrder, $request) {
            foreach ($validated['received_items'] as $received) {
                $poItem = PurchaseOrderItem::find($received['item_id']);
                
                if ($poItem->purchase_order_id !== $purchaseOrder->id) continue;

                $poItem->update(['quantity_received' => $poItem->quantity_received + $received['quantity']]);

                // Update Stock
                $stock = Stock::firstOrCreate(
                    ['product_id' => $poItem->product_id, 'location_id' => $purchaseOrder->store_id],
                    ['quantity' => 0]
                );
                $stock->increment('quantity', $received['quantity']);

                // Create Movement
                StockMovement::create([
                    'product_id' => $poItem->product_id,
                    'to_location_id' => $purchaseOrder->store_id,
                    'quantity' => $received['quantity'],
                    'type' => 'purchase',
                    'reference_type' => PurchaseOrder::class,
                    'reference_id' => $purchaseOrder->id,
                    'user_id' => $request->user()->id,
                    'notes' => 'Received from PO ' . $purchaseOrder->po_number,
                ]);
            }

            // Check if fully received
            $allReceived = true;
            foreach ($purchaseOrder->items as $item) {
                if ($item->quantity_received < $item->quantity_ordered) {
                    $allReceived = false;
                    break;
                }
            }

            if ($allReceived) {
                $purchaseOrder->update(['status' => 'received']);
            } else {
                $purchaseOrder->update(['status' => 'shipped']); // Partially received? Or stick to shipped/received logic.
            }

            return $purchaseOrder->fresh('items');
        });
    }
}
