<?php

namespace App\Http\Controllers;

use App\Models\Location;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function index(Request $request)
    {
        $query = Location::query();

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        return $query->get();
    }

    public function show(Location $location)
    {
        return $location;
    }
    
    // Minimal Read-Only for now as Locations are likely seeded or Admin-only setup
    // But let's add store for completeness if requested.
    
    public function store(Request $request)
    {
         $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'type' => 'required|in:store,warehouse,production',
        ]);
        
        return Location::create($validated);
    }
}
