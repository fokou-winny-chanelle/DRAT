<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductionRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'production_location_id',
        'store_id',
        'requested_by',
        'approved_by',
        'status',
        'notes',
    ];

    public function productionLocation()
    {
        return $this->belongsTo(Location::class, 'production_location_id');
    }

    public function store()
    {
        return $this->belongsTo(Location::class, 'store_id');
    }

    public function requester()
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function items()
    {
        return $this->hasMany(ProductionItem::class);
    }
}
