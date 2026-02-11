<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransferRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'from_store_id',
        'to_store_id',
        'requested_by',
        'approved_by',
        'status', // pending, approved, rejected, in_transit, completed, cancelled
        'notes',
    ];

    public function fromStore()
    {
        return $this->belongsTo(Location::class, 'from_store_id');
    }

    public function toStore()
    {
        return $this->belongsTo(Location::class, 'to_store_id');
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
        return $this->hasMany(TransferItem::class);
    }
}
