<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CustomizationRequest;
use Illuminate\Http\Request;

class CustomizationRequestController extends Controller
{
    // ADMIN ONLY - View all customization requests
    public function index()
    {
        $customizations = CustomizationRequest::latest()->get();

        return response()->json([
            'success' => true,
            'data' => $customizations
        ]);
    }

    // PUBLIC - Customers can submit customization requests
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:30',

            'teddy_type' => 'required|string|max:255',
            'color' => 'required|string|max:100',
            'size' => 'required|string|max:100',
            'teddy_name' => 'required|string|max:255',

            'university' => 'nullable|string|max:255',
            'garland_color' => 'nullable|string|max:100',
            'scroll_or_book' => 'nullable|string|max:100',

            'message' => 'nullable|string|max:2000',
            'requirements' => 'nullable|string|max:2000',
        ]);

        $customization = CustomizationRequest::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customization request submitted successfully!',
            'data' => $customization
        ], 201);
    }

    // ADMIN ONLY - View a single request
    public function show($id)
    {
        $customization = CustomizationRequest::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $customization
        ]);
    }

    // ADMIN ONLY - Update request status
    public function update(Request $request, $id)
    {
        $customization = CustomizationRequest::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:Pending,Approved,Processing,Completed,Cancelled'
        ]);

        $customization->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customization status updated!',
            'data' => $customization
        ]);
    }

    // ADMIN ONLY - Delete a request
    public function destroy($id)
    {
        $customization = CustomizationRequest::findOrFail($id);

        $customization->delete();

        return response()->json([
            'success' => true,
            'message' => 'Customization request deleted successfully!'
        ]);
    }
}
