<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    Schema::create('orders', function (Blueprint $table) {
        $table->id(); // Handles "id"
        $table->foreignId('restaurant_id')->constrained()->onDelete('cascade'); 
        $table->decimal('order_amount', 8, 2); // Handles "order_amount"
        $table->dateTime('order_time'); // Handles "order_time"
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
