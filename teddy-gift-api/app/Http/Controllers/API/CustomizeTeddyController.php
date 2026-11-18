<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CustomizeTeddy;
use Illuminate\Http\Request;

class CustomizeTeddyController extends Controller
{
    // Get all teddy and gift customizations
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => CustomizeTeddy::latest()->get()
        ]);
    }

    // Save teddy and gift customization
    public function store(Request $request)
{
    $validated = $request->validate([
        'customer_name' => 'required|string|max:255',
        'email' => 'nullable|email|max:255',
        'phone' => 'nullable|string|max:30',
        'gift_type' => 'required|string|max:255',
        'teddy_type' => 'nullable|string|max:255',
        'color' => 'nullable|string|max:100',
        'size' => 'nullable|string|max:100',
        'teddy_name' => 'nullable|string|max:255',
        'gift_details' => 'nullable|string',
        'message' => 'nullable|string',
        'requirements' => 'nullable|string',
    ]);

    $customization = CustomizeTeddy::create($validated);

    return response()->json([
        'message' => 'Customization saved successfully!',
        'data' => $customization,
    ], 201);
}

    // Get one customization
    public function show($id)
    {
        return response()->json([
            'success' => true,
            'data' => CustomizeTeddy::findOrFail($id)
        ]);
    }

    // Update status
    public function update(Request $request, $id)
    {
        $customization = CustomizeTeddy::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:Pending,Approved,Processing,Completed,Cancelled'
        ]);

        $customization->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Status updated successfully!',
            'data' => $customization
        ]);
    }

    // Delete customization
    public function destroy($id)
    {
        CustomizeTeddy::findOrFail($id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Customization deleted successfully!'
        ]);
    }
}