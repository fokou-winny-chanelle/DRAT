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
        ]);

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
        ]);

        $product->update($validated);
        return $product;
    }

    public function destroy(Product $product)
    {
        $product->delete();
        return response()->noContent();
    }
}
