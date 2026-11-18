<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CustomizeTeddy;
use Illuminate\Http\Request;

class CustomizeTeddyController extends Controller
{
    // Get all teddy and gift customizations with product details
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => CustomizeTeddy::with('product')
                ->latest()
                ->get()
        ]);
    }

    // Save teddy and gift customization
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
            'gift_details' => 'nullable|string',
            'message' => 'nullable|string',
            'requirements' => 'nullable|string',
        ]);

        $customization = CustomizeTeddy::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customization saved successfully!',
            'data' => $customization->load('product'),
        ], 201);
    }

    // Get one customization with product details
    public function show($id)
    {
        return response()->json([
            'success' => true,
            'data' => CustomizeTeddy::with('product')->findOrFail($id)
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
            'data' => $customization->load('product')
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
