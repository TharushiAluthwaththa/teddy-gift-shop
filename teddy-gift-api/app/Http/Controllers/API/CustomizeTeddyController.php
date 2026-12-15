<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CustomizeTeddy;
use Illuminate\Http\Request;

class CustomizeTeddyController extends Controller
{
    // ADMIN ONLY - Get all teddy and gift customizations
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => CustomizeTeddy::with('product')
                ->latest()
                ->get()
        ]);
    }

    // PUBLIC - Customers can submit customization requests
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',

            'customer_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:30',

            'gift_type' => 'required|string|max:255',
            'teddy_type' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:100',
            'size' => 'nullable|string|max:100',
            'teddy_name' => 'nullable|string|max:255',

            'gift_details' => 'nullable|string|max:2000',
            'message' => 'nullable|string|max:2000',
            'requirements' => 'nullable|string|max:2000',
        ]);

        $customization = CustomizeTeddy::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customization saved successfully!',
            'data' => $customization->load('product'),
        ], 201);
    }

    // ADMIN ONLY - Get one customization
    public function show($id)
    {
        return response()->json([
            'success' => true,
            'data' => CustomizeTeddy::with('product')->findOrFail($id)
        ]);
    }

    // ADMIN ONLY - Update customization status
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
            'data' => $customization->load('product')
        ]);
    }

    // ADMIN ONLY - Delete customization
    public function destroy($id)
    {
        $customization = CustomizeTeddy::findOrFail($id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Customization deleted successfully!'
        ]);
    }
}
