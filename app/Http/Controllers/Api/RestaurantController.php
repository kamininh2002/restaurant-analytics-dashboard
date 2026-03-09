<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Restaurant;
use Illuminate\Http\Request;

class RestaurantController extends Controller
{
    // Get all restaurants (with optional search)
    public function index(Request $request)
    {
        $query = Restaurant::query();

        // Optional: If the frontend sends a search term, filter by name
        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // Fetch the restaurants and return as JSON
        $restaurants = $query->get();

        return response()->json([
            'success' => true,
            'data' => $restaurants
        ]);
    }
}