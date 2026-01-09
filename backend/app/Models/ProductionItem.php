<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductionItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'production_request_id',
        'product_id',
        'quantity_requested',
        'quantity_approved',
    ];

    public function productionRequest()
    {
        return $this->belongsTo(ProductionRequest::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
