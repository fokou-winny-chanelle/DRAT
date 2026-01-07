<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransferItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'transfer_request_id',
        'product_id',
        'quantity_requested',
        'quantity_sent',
        'quantity_received',
    ];

    public function transferRequest()
    {
        return $this->belongsTo(TransferRequest::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
