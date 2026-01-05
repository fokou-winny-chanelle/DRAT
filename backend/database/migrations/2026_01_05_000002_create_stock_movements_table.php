<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->onDelete('cascade');
            $table->foreignId('from_location_id')->nullable()->constrained('locations');
            $table->foreignId('to_location_id')->nullable()->constrained('locations');
            $table->integer('quantity'); // Positive or Negative
            $table->enum('type', [
                'purchase', 
                'sale', 
                'transfer_out', 
                'transfer_in', 
                'production_consumption', 
                'return', 
                'adjustment',
                'damage'
            ]);
            $table->string('reference_type')->nullable(); // e.g. PurchaseOrder, Sale
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->foreignId('user_id')->constrained(); // Performed by
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
