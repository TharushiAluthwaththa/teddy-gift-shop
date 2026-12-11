<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    // Get products for Home and Shop pages 
    public function index(Request $request)
    {
        $query = Product::with('category')
            ->where('status', true);

        // Search products by name
        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // Filter by category slug
        
// Filter by category slug
if ($request->filled('category')) {
    $query->whereHas('category', function ($q) use ($request) {
        $q->where('slug', $request->category);
    });
}


        // Filter featured products
        if ($request->filled('featured')) {
            $query->where('featured', $request->boolean('featured'));
        }

        // Filter by maximum price
        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        // Sort products
        switch ($request->get('sort')) {
            case 'price_low':
                $query->orderBy('price', 'asc');
                break;

            case 'price_high':
                $query->orderBy('price', 'desc');
                break;

            case 'rating':
                $query->orderBy('rating', 'desc');
                break;

            default:
                $query->latest();
                break;
        }

        $products = $query->paginate(12)->withQueryString();

        return response()->json([
            'success' => true,
            'data' => $products
        ]);
    }

    // Get one product by slug
    
public function show($slug)
{
    // First, search by product slug
    $product = Product::with('category')
        ->where('slug', $slug)
        ->where('status', true)
        ->first();

    // If not found and the value is numeric, search by product ID
    if (!$product && is_numeric($slug)) {
        $product = Product::with('category')
            ->where('id', $slug)
            ->where('status', true)
            ->first();
    }

    // If product does not exist
    if (!$product) {
        return response()->json([
            'success' => false,
            'message' => 'Product not found.'
        ], 404);
    }

    return response()->json([
        'success' => true,
        'data' => $product
    ]);
}


    // Get all products for Admin

// Get all products for Admin

// Get all products for Admin
public function adminIndex(Request $request)
{
    $query = Product::with('category');

    // Search products
    if ($request->filled('search')) {
        $query->where('name', 'like', '%' . $request->search . '%');
    }

    // Filter by category
    if ($request->filled('category_id')) {
        $query->where('category_id', $request->category_id);
    }

    // Get ALL products (No 12 product limit)
    $products = $query->latest()->get();

    return response()->json([
        'success' => true,
        'data' => $products
    ]);
}



    // Get one product for Admin Edit page
    public function adminShow($id)
    {
        $product = Product::with('category')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $product
        ]);
    }



    // Add new product
    
// Add new product
// Add new product

public function store(Request $request)
{
   \Log::info('PRODUCT COLORS DEBUG', [
        'colors' => $request->input('colors'),
        'all_data' => $request->all(),
    ]);

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'category_id' => 'required|exists:categories,id',
        'description' => 'nullable|string',
        'price' => 'required|numeric|min:0',
        'old_price' => 'nullable|numeric|min:0',
        'rating' => 'nullable|numeric|min:0|max:5',
        'stock' => 'nullable|integer|min:0',
        'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',

        // Product Sizes
        'sizes' => 'nullable|array',
        'sizes.*' => 'in:S,M,L',

        // Product Colors
        'colors' => 'nullable|array',
        'colors.*' => 'string|max:50',
    ]);

    // Generate unique slug
    $slug = Str::slug($validated['name']);
    $originalSlug = $slug;
    $count = 1;

    while (Product::where('slug', $slug)->exists()) {
        $slug = $originalSlug . '-' . $count;
        $count++;
    }

    // Upload image
    $imagePath = $request->file('image')->store('products', 'public');

    // Create product
    $product = Product::create([
        'name' => $validated['name'],
        'slug' => $slug,
        'category_id' => $validated['category_id'],
        'description' => $validated['description'] ?? null,
        'price' => $validated['price'],
        'old_price' => $validated['old_price'] ?? null,
        'rating' => $validated['rating'] ?? 0,
        'stock' => $validated['stock'] ?? 0,
        'image' => $imagePath,

        // Save Sizes and Colors
        'sizes' => $validated['sizes'] ?? [],
        'colors' => $validated['colors'] ?? [],

        'featured' => false,
        'status' => true,
    ]);

    return response()->json([
        'success' => true,
        'message' => 'Product added successfully.',
        'data' => $product->load('category'),
        'image_url' => asset('storage/' . $imagePath),
    ], 201);
}


    // Update existing product
   
// Update existing product
// Update existing product

public function update(Request $request, $id)
{
    $product = Product::findOrFail($id);

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'category_id' => 'required|exists:categories,id',
        'description' => 'nullable|string',
        'price' => 'required|numeric|min:0',
        'old_price' => 'nullable|numeric|min:0',
        'rating' => 'nullable|numeric|min:0|max:5',
        'stock' => 'required|integer|min:0',
        'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',

        // Product Sizes
        'sizes' => 'nullable|array',
        'sizes.*' => 'in:S,M,L',

        // Product Colors
        'colors' => 'nullable|array',
        'colors.*' => 'string|max:50',
    ]);

    $product->name = $validated['name'];
    $product->category_id = $validated['category_id'];
    $product->description = $validated['description'] ?? null;
    $product->price = $validated['price'];
    $product->old_price = $validated['old_price'] ?? null;
    $product->rating = $validated['rating'] ?? 0;
    $product->stock = $validated['stock'];

    // Update Sizes and Colors
    $product->sizes = $validated['sizes'] ?? [];
    $product->colors = $validated['colors'] ?? [];

    // Upload new image if selected
    if ($request->hasFile('image')) {

        if (
            $product->image &&
            Storage::disk('public')->exists($product->image)
        ) {
            Storage::disk('public')->delete($product->image);
        }

        $product->image = $request->file('image')
            ->store('products', 'public');
    }

    $product->save();

    return response()->json([
        'success' => true,
        'message' => 'Product updated successfully.',
        'data' => $product->load('category'),
        'image_url' => $product->image
            ? asset('storage/' . $product->image)
            : null,
    ]);
}



    // Delete product
    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully.'
        ]);
    }


}

