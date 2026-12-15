<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomizeTeddy extends Model
{
    protected $fillable = [
        'product_id',
        'customer_name',
        'email',
        'phone',
        'gift_type',
        'teddy_type',
        'color',
        'size',
        'teddy_name',
        'gift_details',
        'message',
        'requirements',
        'status',
    ];

    // Default status for new customization requests
    protected $attributes = [
        'status' => 'Pending',
    ];

    // Relationship with Product
    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
