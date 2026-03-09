<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index(Request $request)
    {
        // --- 1. Build the Base Query & Apply ALL Filters ---
        $baseQuery = Order::query();

        if ($request->has('restaurant_id') && $request->restaurant_id != '') {
            $baseQuery->where('restaurant_id', $request->restaurant_id);
        }

        if ($request->has('start_date') && $request->has('end_date') && $request->start_date != '' && $request->end_date != '') {
            $baseQuery->whereBetween('order_time', [$request->start_date . ' 00:00:00', $request->end_date . ' 23:59:59']);
        }

        // NEW: Amount Range Filter
        if ($request->has('min_amount') && $request->min_amount != '') {
            $baseQuery->where('order_amount', '>=', $request->min_amount);
        }
        if ($request->has('max_amount') && $request->max_amount != '') {
            $baseQuery->where('order_amount', '<=', $request->max_amount);
        }

        // NEW: Hour Range Filter (Extracts hour from datetime)
        if ($request->has('start_hour') && $request->has('end_hour') && $request->start_hour != '' && $request->end_hour != '') {
            $baseQuery->whereRaw('HOUR(order_time) BETWEEN ? AND ?', [$request->start_hour, $request->end_hour]);
        }


        // --- 2. Calculate Daily Trends ---
        $dailyTrends = (clone $baseQuery)
            ->select(
                DB::raw('DATE(order_time) as date'),
                DB::raw('COUNT(id) as total_orders'),
                DB::raw('SUM(order_amount) as total_revenue'),
                DB::raw('AVG(order_amount) as average_order_value')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();


        // --- 3. Calculate Peak Order Hour Per Day ---
        $hourlyData = (clone $baseQuery)
            ->select(
                DB::raw('DATE(order_time) as date'),
                DB::raw('HOUR(order_time) as hour'),
                DB::raw('COUNT(id) as order_count')
            )
            ->groupBy('date', 'hour')
            ->get();

        $peakHours = $hourlyData->groupBy('date')->map(function ($dayData) {
            return $dayData->sortByDesc('order_count')->first();
        })->values();


        // --- 4. Get Top 3 Restaurants by Revenue ---
        // We reuse the filtered base query so the Top 3 dynamically respects the Amount and Hour filters too!
        $topRestaurants = (clone $baseQuery)
            ->select(
                'restaurant_id',
                DB::raw('SUM(order_amount) as total_revenue')
            )
            ->with('restaurant:id,name') 
            ->groupBy('restaurant_id')
            ->orderByDesc('total_revenue')
            ->limit(3)
            ->get();


        // Return everything in one neat JSON package
        return response()->json([
            'success' => true,
            'data' => [
                'daily_trends' => $dailyTrends,
                'peak_hours' => $peakHours,
                'top_restaurants' => $topRestaurants
            ]
        ]);
    }
}