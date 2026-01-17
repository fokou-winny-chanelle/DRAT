<?php

namespace App\Http\Controllers;

use App\Models\ProductionRequest;
use App\Models\ProductionItem;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductionController extends Controller
{
    public function index()
    {
        return ProductionRequest::with(['store', 'productionLocation', 'requester', 'approver', 'items.product'])->latest()->paginate(20);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'production_location_id' => 'required|exists:locations,id', // Must be production type
            'store_id' => 'required|exists:locations,id',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $prodRequest = ProductionRequest::create([
                'production_location_id' => $validated['production_location_id'],
                'store_id' => $validated['store_id'],
                'requested_by' => $request->user()->id,
                'status' => 'pending',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                ProductionItem::create([
                    'production_request_id' => $prodRequest->id,
                    'product_id' => $item['product_id'],
                    'quantity_requested' => $item['quantity'],
                ]);
            }

            return $prodRequest->load('items');
        });
    }

    public function show(ProductionRequest $productionRequest)
    {
        return $productionRequest->load(['items.product', 'store', 'productionLocation', 'requester', 'approver']);
    }

    public function approve(Request $request, ProductionRequest $productionRequest)
    {
        if ($productionRequest->status !== 'pending') {
            return response()->json(['message' => 'Request not pending'], 400);
        }

        // Logic: Approval might deduct raw materials? 
        // Or simply authorize production?
        // Let's assume approval updates status and quantities approved.

        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.item_id' => 'required|exists:production_items,id',
            'items.*.quantity_approved' => 'required|integer|min:0',
        ]);

        return DB::transaction(function () use ($productionRequest, $validated, $request) {
            $productionRequest->update([
                'status' => 'approved',
                'approved_by' => $request->user()->id,
            ]);

            foreach ($validated['items'] as $itemData) {
                $item = ProductionItem::find($itemData['item_id']);
                if ($item->production_request_id !== $productionRequest->id) continue;

                $item->update(['quantity_approved' => $itemData['quantity_approved']]);
            }

            return $productionRequest->fresh();
        });
    }

    public function complete(Request $request, ProductionRequest $productionRequest)
    {
        if ($productionRequest->status !== 'approved') {
            return response()->json(['message' => 'Request not approved'], 400);
        }

        // Completion means finished goods are ready and added to Store Stock?
        // Or added to Production Location stock then transferred?
        // Let's assume: Added to Store Stock directly (Production outputs to Store).

        return DB::transaction(function () use ($productionRequest, $request) {
            foreach ($productionRequest->items as $item) {
                $qty = $item->quantity_approved;
                if ($qty <= 0) continue;

                // Add to Store Stock
                $stock = Stock::firstOrCreate(
                    ['product_id' => $item->product_id, 'location_id' => $productionRequest->store_id],
                    ['quantity' => 0]
                );
                $stock->increment('quantity', $qty);

                StockMovement::create([
                    'product_id' => $item->product_id,
                    'to_location_id' => $productionRequest->store_id,
                    'quantity' => $qty,
                    'type' => 'production_consumption',
                    'reference_type' => ProductionRequest::class,
                    'reference_id' => $productionRequest->id,
                    'user_id' => $request->user()->id,
                    'notes' => 'Production Output #' . $productionRequest->id,
                ]);
            }

            $productionRequest->update(['status' => 'completed']);
            return $productionRequest->fresh();
        });
    }
}
