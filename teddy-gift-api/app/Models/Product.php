<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'category_id',
        'description',
        'price',
        'old_price',
        'rating',
        'stock',
        'image',
        'sizes',
        'colors',
        'featured',
        'status',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'old_price' => 'decimal:2',
        'rating' => 'float',
        'stock' => 'integer',
        'sizes' => 'array',
        'colors' => 'array',
        'featured' => 'boolean',
        'status' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
