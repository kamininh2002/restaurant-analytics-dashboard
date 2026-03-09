<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // Get all orders, including their associated restaurant data
    public function index(Request $request)
    {
        // We use with('restaurant') to join the restaurant data automatically
        $query = Order::with('restaurant');

        // Optional: Filter by a specific restaurant ID if the frontend requests it
        if ($request->has('restaurant_id')) {
            $query->where('restaurant_id', $request->restaurant_id);
        }

        // Fetch the orders (ordered by newest first)
        $orders = $query->orderBy('order_time', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $orders
        ]);
    }
}