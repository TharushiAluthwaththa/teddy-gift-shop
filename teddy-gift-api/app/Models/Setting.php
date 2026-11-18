<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = [
        'store_name',
        'store_email',
        'store_phone',
        'store_address',
        'store_logo',
        'teddy_gift_whatsapp',
        'graduation_whatsapp',
        'facebook_url',
        'instagram_url',
        'tiktok_url',
        'currency',
        'delivery_information',
    ];
}
