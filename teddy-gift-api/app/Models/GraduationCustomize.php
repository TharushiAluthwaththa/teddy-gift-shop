<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GraduationCustomize extends Model
{
    protected $table = 'graduation_customizes';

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
}