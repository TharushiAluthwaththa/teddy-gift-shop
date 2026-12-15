<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class ProductController extends Controller
{
    /**
     * Get active products for Home and Shop pages.
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => 'nullable|string|max:255',
            'category' => 'nullable|string|max:255',
            'featured' => 'nullable|boolean',
            'max_price' => 'nullable|numeric|min:0',
            'sort' => 'nullable|in:price_low,price_high,rating,latest',
        ]);

        $query = Product::with('category')
            ->where('status', true);

        // Search products by name.
        if (!empty($validated['search'])) {
            $query->where(
                'name',
                'like',
                '%' . $validated['search'] . '%'
            );
        }

        // Filter by category slug.
        if (!empty($validated['category'])) {
            $query->whereHas('category', function ($q) use ($validated) {
                $q->where('slug', $validated['category']);
            });
        }

        // Filter featured products.
        if (array_key_exists('featured', $validated)) {
            $query->where('featured', $validated['featured']);
        }

        // Filter by maximum price.
        if (isset($validated['max_price'])) {
            $query->where('price', '<=', $validated['max_price']);
        }

        // Sort products.
        switch ($validated['sort'] ?? 'latest') {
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
            'data' => $products,
        ]);
    }


    /**
     * Get one active product by slug or ID.
     */
    public function show($slug)
    {
        $product = Product::with('category')
            ->where('slug', $slug)
            ->where('status', true)
            ->first();

        // Numeric ID fallback.
        if (!$product && is_numeric($slug)) {
            $product = Product::with('category')
                ->where('id', $slug)
                ->where('status', true)
                ->first();
        }

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }


    /**
     * Get all products for Admin.
     */
    public function adminIndex(Request $request)
    {
        $validated = $request->validate([
            'search' => 'nullable|string|max:255',
            'category_id' => 'nullable|integer|exists:categories,id',
        ]);

        $query = Product::with('category');

        // Search products.
        if (!empty($validated['search'])) {
            $query->where(
                'name',
                'like',
                '%' . $validated['search'] . '%'
            );
        }

        // Filter by category ID.
        if (isset($validated['category_id'])) {
            $query->where('category_id', $validated['category_id']);
        }

        // Return all matching products for Admin.
        $products = $query->latest()->get();

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }


    /**
     * Get one product for Admin Edit page.
     */
    public function adminShow($id)
    {
        $product = Product::with('category')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }


    /**
     * Add a new product.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|integer|exists:categories,id',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'old_price' => 'nullable|numeric|min:0',
            'rating' => 'nullable|numeric|min:0|max:5',
            'stock' => 'nullable|integer|min:0',

            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',

            // Product sizes.
            'sizes' => 'nullable|array',
            'sizes.*' => 'string|in:S,M,L',

            // Product colors.
            'colors' => 'nullable|array',
            'colors.*' => 'string|max:50',
        ]);

        $imagePath = null;

        try {
            // Generate a URL-friendly slug.
            $originalSlug = Str::slug($validated['name']);

            if (empty($originalSlug)) {
                $originalSlug = 'product';
            }

            $slug = $originalSlug;
            $count = 1;

            // Make slug unique.
            while (Product::where('slug', $slug)->exists()) {
                $slug = $originalSlug . '-' . $count;
                $count++;
            }

            // Upload product image.
            $imagePath = $request->file('image')
                ->store('products', 'public');

            if (!$imagePath) {
                throw new \RuntimeException('Product image upload failed.');
            }

            // Create product.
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

        } catch (Throwable $e) {
            // Remove uploaded image if product creation fails.
            if ($imagePath && Storage::disk('public')->exists($imagePath)) {
                Storage::disk('public')->delete($imagePath);
            }

            throw $e;
        }
    }


    /**
     * Update an existing product.
     */
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|integer|exists:categories,id',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'old_price' => 'nullable|numeric|min:0',
            'rating' => 'nullable|numeric|min:0|max:5',
            'stock' => 'required|integer|min:0',

            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',

            // Product sizes.
            'sizes' => 'nullable|array',
            'sizes.*' => 'string|in:S,M,L',

            // Product colors.
            'colors' => 'nullable|array',
            'colors.*' => 'string|max:50',
        ]);

        // Preserve existing image unless a new image is uploaded.
        $oldImagePath = $product->image;
        $newImagePath = null;

        // Update product details.
        $product->name = $validated['name'];
        $product->category_id = $validated['category_id'];
        $product->description = $validated['description'] ?? null;
        $product->price = $validated['price'];
        $product->old_price = $validated['old_price'] ?? null;
        $product->rating = $validated['rating'] ?? 0;
        $product->stock = $validated['stock'];
        $product->sizes = $validated['sizes'] ?? [];
        $product->colors = $validated['colors'] ?? [];

        try {
            // Upload new image first.
            if ($request->hasFile('image')) {
                $newImagePath = $request->file('image')
                    ->store('products', 'public');

                if (!$newImagePath) {
                    throw new \RuntimeException('Product image upload failed.');
                }

                $product->image = $newImagePath;
            }

            // Save product changes.
            $product->save();

            // Delete old image only after successful save.
            if (
                $newImagePath &&
                $oldImagePath &&
                Storage::disk('public')->exists($oldImagePath)
            ) {
                Storage::disk('public')->delete($oldImagePath);
            }

            return response()->json([
                'success' => true,
                'message' => 'Product updated successfully.',
                'data' => $product->load('category'),
                'image_url' => $product->image
                    ? asset('storage/' . $product->image)
                    : null,
            ]);

        } catch (Throwable $e) {
            // If update fails, remove the newly uploaded image.
            if (
                $newImagePath &&
                Storage::disk('public')->exists($newImagePath)
            ) {
                Storage::disk('public')->delete($newImagePath);
            }

            throw $e;
        }
    }


    /**
     * Delete a product.
     */
    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        $imagePath = $product->image;

        // Delete product from database first.
        $product->delete();

        // Delete image only after successful database deletion.
        if (
            $imagePath &&
            Storage::disk('public')->exists($imagePath)
        ) {
            Storage::disk('public')->delete($imagePath);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully.',
        ]);
    }
}
