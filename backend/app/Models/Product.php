<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'sku',
        'category_id',
        'type',
        'unit',
        'cost_price',
        'pricing_type',
        'fixed_price',
        'minimum_price',
        'status',
        'image_url',
        'description',
        'alert_threshold',
    ];

    protected $appends = ['stock'];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function stocks()
    {
        return $this->hasMany(Stock::class);
    }

    public function getStockAttribute()
    {
        return $this->stocks()->sum('quantity');
    }
}
