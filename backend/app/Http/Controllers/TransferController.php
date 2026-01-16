<?php

namespace App\Http\Controllers;

use App\Models\TransferRequest;
use App\Models\TransferItem;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransferController extends Controller
{
    public function index()
    {
        return TransferRequest::with(['fromStore', 'toStore', 'requester', 'approver', 'items.product'])->latest()->paginate(20);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'from_store_id' => 'required|exists:locations,id',
            'to_store_id' => 'required|exists:locations,id|different:from_store_id',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $transfer = TransferRequest::create([
                'from_store_id' => $validated['from_store_id'],
                'to_store_id' => $validated['to_store_id'],
                'requested_by' => $request->user()->id,
                'status' => 'pending',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                TransferItem::create([
                    'transfer_request_id' => $transfer->id,
                    'product_id' => $item['product_id'],
                    'quantity_requested' => $item['quantity'],
                    'quantity_sent' => 0,
                    'quantity_received' => 0,
                ]);
            }

            return $transfer->load('items');
        });
    }

    public function show(TransferRequest $transferRequest)
    {
        return $transferRequest->load(['items.product', 'fromStore', 'toStore', 'requester', 'approver']);
    }

    public function approve(Request $request, TransferRequest $transferRequest)
    {
        if ($transferRequest->status !== 'pending') {
            return response()->json(['message' => 'Transfer not pending'], 400);
        }

        return DB::transaction(function () use ($transferRequest, $request) {
            $transferRequest->update([
                'status' => 'approved', // Or directly to 'in_transit' if approval implies sending
                'approved_by' => $request->user()->id,
            ]);

            // Assuming separate 'Ship' step or Approve = Ship?
            // Let's assume Approve initiates shipment for simplicity, or we update to 'approved' and wait for 'ship'.
            // For now, let's say "Approve" moves stock OUT of source store into "Transit" (conceptually).
            // Actually, best practice: Approve -> In Transit (Deduct Source).

            $transferRequest->update(['status' => 'in_transit']);

            foreach ($transferRequest->items as $item) {
                // Check stock
                $stock = Stock::where('product_id', $item->product_id)
                    ->where('location_id', $transferRequest->from_store_id)
                    ->first();

                $qtyToSend = $item->quantity_requested; // Can be partial? assume full for now

                if (!$stock || $stock->quantity < $qtyToSend) {
                    throw new \Exception("Insufficient stock in source store for product: " . $item->product->name);
                }

                $stock->decrement('quantity', $qtyToSend);
                $item->update(['quantity_sent' => $qtyToSend]);

                StockMovement::create([
                    'product_id' => $item->product_id,
                    'from_location_id' => $transferRequest->from_store_id,
                    'to_location_id' => $transferRequest->to_store_id, // It's going there, but not arrived yet.
                    'quantity' => -$qtyToSend,
                    'type' => 'transfer_out',
                    'reference_type' => TransferRequest::class,
                    'reference_id' => $transferRequest->id,
                    'user_id' => $request->user()->id,
                    'notes' => 'Transfer Out #' . $transferRequest->id,
                ]);
            }

            return $transferRequest->fresh();
        });
    }

    public function receive(Request $request, TransferRequest $transferRequest)
    {
        if ($transferRequest->status !== 'in_transit') {
            return response()->json(['message' => 'Transfer not in transit'], 400);
        }

        return DB::transaction(function () use ($transferRequest, $request) {
            foreach ($transferRequest->items as $item) {
                $qtyReceived = $item->quantity_sent; // Assume full receipt for now, or allow partial via request input

                // Update Item
                $item->update(['quantity_received' => $qtyReceived]);

                // Add to Dest Stock
                $stock = Stock::firstOrCreate(
                    ['product_id' => $item->product_id, 'location_id' => $transferRequest->to_store_id],
                    ['quantity' => 0]
                );
                $stock->increment('quantity', $qtyReceived);

                StockMovement::create([
                    'product_id' => $item->product_id,
                    'from_location_id' => $transferRequest->from_store_id, // Came from there
                    'to_location_id' => $transferRequest->to_store_id,
                    'quantity' => $qtyReceived,
                    'type' => 'transfer_in',
                    'reference_type' => TransferRequest::class,
                    'reference_id' => $transferRequest->id,
                    'user_id' => $request->user()->id,
                    'notes' => 'Transfer In #' . $transferRequest->id,
                ]);
            }

            $transferRequest->update(['status' => 'completed']);
            return $transferRequest->fresh();
        });
    }
}
