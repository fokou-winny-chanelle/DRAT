<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index()
    {
        return Product::with('category')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'sku' => 'required|string|unique:products,sku',
            'category_id' => 'required|exists:categories,id',
            'type' => 'required|in:physical,service',
            'unit' => 'required|string',
            'cost_price' => 'numeric|min:0',
            'pricing_type' => 'required|in:fixed,variable',
            'fixed_price' => 'nullable|numeric|min:0',
            'minimum_price' => 'nullable|numeric|min:0',
            'status' => 'boolean',
            'image' => 'nullable|image|max:2048', // 2MB Max
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $validated['image_path'] = '/storage/' . $path;
        }

        unset($validated['image']); // Remove from array before creating model if not in fillable

        return Product::create($validated);
    }

    public function show(Product $product)
    {
        return $product->load('category');
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => 'string',
            'sku' => 'string|unique:products,sku,' . $product->id,
            'category_id' => 'exists:categories,id',
            'type' => 'in:physical,service',
            'unit' => 'string',
            'cost_price' => 'numeric|min:0',
            'pricing_type' => 'in:fixed,variable',
            'fixed_price' => 'nullable|numeric|min:0',
            'minimum_price' => 'nullable|numeric|min:0',
            'status' => 'boolean',
            'image' => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            // Optional: Delete old image
            // if ($product->image_path) Storage::disk('public')->delete(...)
            
            $path = $request->file('image')->store('products', 'public');
            $validated['image_path'] = '/storage/' . $path;
        }
        
        unset($validated['image']);

        $product->update($validated);
        return $product;
    }

    public function destroy(Product $product)
    {
        $product->delete();
        return response()->noContent();
    }
}
