<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\Setting;

class AdminSettingsController extends Controller
{
    // Get Admin Settings
    public function index()
    {
        $settings = Setting::first();

        if (!$settings) {
            $settings = Setting::create([
                'store_name' => 'LUVINA',
                'currency' => 'LKR',
            ]);
        }

        return response()->json([
            'success' => true,
            'settings' => $settings,
        ], 200);
    }

    // Get Public Store Settings
    public function publicSettings()
    {
        $settings = Setting::first();

        return response()->json([
            'teddy_gift_whatsapp' =>
                $settings?->teddy_gift_whatsapp ?: '94704530906',

            'graduation_whatsapp' =>
                $settings?->graduation_whatsapp ?: '94704530906',
        ], 200);
    }

    // Update Admin Settings
    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'store_name' => 'sometimes|required|string|max:255',
            'store_email' => 'nullable|email|max:255',
            'store_phone' => 'nullable|string|max:30',
            'store_address' => 'nullable|string',
            'store_logo' => 'nullable|string|max:255',

            'teddy_gift_whatsapp' => 'nullable|string|max:30',
            'graduation_whatsapp' => 'nullable|string|max:30',

            'facebook_url' => 'nullable|url|max:255',
            'instagram_url' => 'nullable|url|max:255',
            'tiktok_url' => 'nullable|url|max:255',

            'currency' => 'sometimes|required|string|max:10',
            'delivery_information' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $settings = Setting::first();

        if (!$settings) {
            $settings = new Setting();
        }

        $settings->fill($validator->validated());
        $settings->save();

        return response()->json([
            'success' => true,
            'message' => 'Settings updated successfully',
            'settings' => $settings,
        ], 200);
    }
}
