<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomizationRequest extends Model
{
    protected $fillable = [
        'customer_name',
        'email',
        'phone',
        'teddy_type',
        'color',
        'size',
        'teddy_name',
        'university',
        'garland_color',
        'scroll_or_book',
        'message',
        'requirements',
        'status',
    ];

    protected $attributes = [
        'status' => 'Pending',
    ];
}
