<?php
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\RestaurantController;
use App\Http\Controllers\Api\OrderController; 
use App\Http\Controllers\Api\AnalyticsController; 

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');



Route::get('/restaurants', [RestaurantController::class, 'index']);
Route::get('/orders', [OrderController::class, 'index']); 
Route::get('/analytics', [AnalyticsController::class, 'index']); 


Route::get('/orders', function (Illuminate\Http\Request $request) {
    // We can fetch all orders, or if you want to be advanced, you can apply the same filters here later!
    return response()->json([
        'success' => true,
        'data' => Order::with('restaurant:id,name')->orderBy('order_time', 'desc')->get()
    ]);
});