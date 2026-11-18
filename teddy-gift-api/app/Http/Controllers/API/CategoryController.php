<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    // ==========================================
    // CUSTOMER: Get all active categories
    // ==========================================
    public function index()
    {
        $categories = Category::where('status', true)
            ->withCount('products')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }


    // ==========================================
    // CUSTOMER: Get one category with products
    // ==========================================
    public function show($slug)
    {
        $category = Category::where('slug', $slug)
            ->where('status', true)
            ->with([
                'products' => function ($query) {
                    $query->where('status', true);
                }
            ])
            ->withCount('products')
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $category
        ]);
    }


    // ==========================================
    // ADMIN: Get all categories
    // ==========================================
    public function adminIndex(Request $request)
    {
        $query = Category::withCount('products');

        if ($request->filled('search')) {
            $query->where(
                'name',
                'like',
                '%' . $request->search . '%'
            );
        }

        $categories = $query->latest()->paginate(12);

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }


    // ==========================================
    // ADMIN: Add new category
    // ==========================================
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',

            'description' => 'nullable|string',

            'image' => [
                'nullable',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120'
            ],

            'status' => 'nullable|boolean',
        ]);

        // Generate unique slug
        $slug = Str::slug($validated['name']);

        $originalSlug = $slug;
        $count = 1;

        while (Category::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $count;
            $count++;
        }

        // Upload image
        $imagePath = null;

        if ($request->hasFile('image')) {

            $imagePath = $request->file('image')
                ->store('categories', 'public');
        }

        // Create category
        $category = Category::create([
            'name' => $validated['name'],

            'slug' => $slug,

            'description' => $validated['description'] ?? null,

            'image' => $imagePath,

            'status' => $validated['status'] ?? true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Category added successfully.',

            'data' => $category->loadCount('products')
        ], 201);
    }


    // ==========================================
    // ADMIN: Get one category
    // ==========================================
    public function adminShow($id)
    {
        $category = Category::withCount('products')
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $category
        ]);
    }


    // ==========================================
    // ADMIN: Update category
    // ==========================================
    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([

            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                'unique:categories,name,' . $id
            ],

            'description' => 'nullable|string',

            'image' => [
                'sometimes',
                'nullable',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120'
            ],

            'status' => 'sometimes|boolean',
        ]);


        // Update name and slug
        if (isset($validated['name'])) {

            $category->name = $validated['name'];

            $slug = Str::slug($validated['name']);

            $originalSlug = $slug;
            $count = 1;

            while (
                Category::where('slug', $slug)
                    ->where('id', '!=', $id)
                    ->exists()
            ) {
                $slug = $originalSlug . '-' . $count;
                $count++;
            }

            $category->slug = $slug;
        }


        // Update description
        if (array_key_exists('description', $validated)) {

            $category->description = $validated['description'];
        }


        // Update image
        if ($request->hasFile('image')) {

            // Delete old image
            if ($category->image) {

                Storage::disk('public')->delete(
                    $category->image
                );
            }

            // Store new image
            $category->image = $request->file('image')
                ->store('categories', 'public');
        }


        // Update status
        if (array_key_exists('status', $validated)) {

            $category->status = $validated['status'];
        }


        $category->save();

        return response()->json([
            'success' => true,
            'message' => 'Category updated successfully.',

            'data' => $category->loadCount('products')
        ]);
    }


    // ==========================================
    // ADMIN: Delete category
    // ==========================================
    public function destroy($id)
    {
        $category = Category::findOrFail($id);

        // Prevent deleting category with products
        if ($category->products()->exists()) {

            return response()->json([
                'success' => false,

                'message' => 'Cannot delete this category because it has products. Move or delete its products first.'
            ], 422);
        }


        // Delete category image
        if ($category->image) {

            Storage::disk('public')->delete(
                $category->image
            );
        }


        // Delete category
        $category->delete();

        return response()->json([
            'success' => true,

            'message' => 'Category deleted successfully.'
        ]);
    }
}
