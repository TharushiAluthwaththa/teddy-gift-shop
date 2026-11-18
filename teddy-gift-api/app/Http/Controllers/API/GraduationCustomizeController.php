<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\GraduationCustomize;
use Illuminate\Http\Request;


class GraduationCustomizeController extends Controller
{
    // Get all graduation customizations
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => GraduationCustomize::latest()->get()
        ]);
    }

    // Save graduation customization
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
        'message' => 'nullable|string',
        'requirements' => 'nullable|string',
    ]);

    $graduation = GraduationCustomize::create($validated);

    return response()->json([
        'success' => true,
        'message' => 'Graduation customization saved successfully!',
        'data' => $graduation
    ], 201);
}

    // Get one graduation customization
    public function show($id)
    {
        return response()->json([
            'success' => true,
            'data' => GraduationCustomize::findOrFail($id)
        ]);
    }

    // Update status
    public function update(Request $request, $id)
    {
        $customization = GraduationCustomize::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:Pending,Approved,Processing,Completed,Cancelled'
        ]);

        $customization->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Graduation status updated successfully!',
            'data' => $customization
        ]);
    }

    // Delete customization
    public function destroy($id)
    {
        GraduationCustomize::findOrFail($id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Graduation customization deleted successfully!'
        ]);
    }
}