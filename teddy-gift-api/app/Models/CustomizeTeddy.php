<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomizeTeddy extends Model
{
    protected $fillable = [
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
}