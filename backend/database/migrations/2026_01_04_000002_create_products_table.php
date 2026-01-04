<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('sku')->unique();
            $table->foreignId('category_id')->constrained()->onDelete('cascade');
            $table->enum('type', ['physical', 'service']);
            $table->string('unit')->default('piece'); // piece, pack, kg, liter
            $table->decimal('cost_price', 10, 2)->default(0);
            
            $table->enum('pricing_type', ['fixed', 'variable']);
            $table->decimal('fixed_price', 10, 2)->nullable();
            $table->decimal('minimum_price', 10, 2)->nullable();
            
            $table->boolean('status')->default(true);
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
