<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sale extends Model
{
    use HasFactory;

    protected $fillable = [
        'receipt_number',
        'store_id',
        'user_id',
        'total_amount',
        'payment_method',
        'status',
        'sale_date',
    ];

    public function store()
    {
        return $this->belongsTo(Location::class, 'store_id');
    }

    public function cashier()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function items()
    {
        return $this->hasMany(SaleItem::class);
    }
}
