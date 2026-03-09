<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use App\Models\Restaurant;
use App\Models\Order;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. Seed Restaurants
        $restaurantsJson = File::get(database_path('data/restaurants.json'));
        $restaurants = json_decode($restaurantsJson, true);

        foreach ($restaurants as $restaurant) {
            Restaurant::updateOrCreate(
                ['id' => $restaurant['id']], // Prevent duplicates
                [
                    'name' => $restaurant['name'],
                    'location' => $restaurant['location'],
                    'cuisine' => $restaurant['cuisine'],
                ]
            );
        }

        // 2. Seed Orders
        $ordersJson = File::get(database_path('data/orders.json'));
        $orders = json_decode($ordersJson, true);

        foreach ($orders as $order) {
            Order::updateOrCreate(
                ['id' => $order['id']], // Prevent duplicates
                [
                    'restaurant_id' => $order['restaurant_id'],
                    'order_amount' => $order['order_amount'],
                    'order_time' => date('Y-m-d H:i:s', strtotime($order['order_time'])), // Format datetime safely
                ]
            );
        }
    }
}