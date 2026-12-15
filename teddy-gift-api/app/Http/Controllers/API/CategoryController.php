<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class CategoryController extends Controller
{
    /**
     * CUSTOMER: Get all active categories.
     */
    public function index()
    {
        $categories = Category::where('status', true)
            ->withCount([
                'products' => function ($query) {
                    $query->where('status', true);
                }
            ])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }


    /**
     * CUSTOMER: Get one active category with active products.
     */
    public function show($slug)
    {
        $category = Category::where('slug', $slug)
            ->where('status', true)
            ->with([
                'products' => function ($query) {
                    $query->where('status', true)
                        ->latest();
                }
            ])
            ->withCount([
                'products' => function ($query) {
                    $query->where('status', true);
                }
            ])
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $category,
        ]);
    }


    /**
     * ADMIN: Get all categories.
     */
    public function adminIndex(Request $request)
    {
        $validated = $request->validate([
            'search' => 'nullable|string|max:255',
        ]);

        $query = Category::withCount('products');

        if (!empty($validated['search'])) {
            $query->where(
                'name',
                'like',
                '%' . $validated['search'] . '%'
            );
        }

        $categories = $query->latest()->paginate(12)
            ->withQueryString();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }


    /**
     * Generate a unique category slug.
     */
    private function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $originalSlug = Str::slug($name);

        if (empty($originalSlug)) {
            $originalSlug = 'category';
        }

        $slug = $originalSlug;
        $count = 1;

        while (
            Category::where('slug', $slug)
                ->when($ignoreId, function ($query) use ($ignoreId) {
                    $query->where('id', '!=', $ignoreId);
                })
                ->exists()
        ) {
            $slug = $originalSlug . '-' . $count;
            $count++;
        }

        return $slug;
    }


    /**
     * ADMIN: Add a new category.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
            'description' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'status' => 'nullable|boolean',
        ]);

        $imagePath = null;

        try {
            $slug = $this->generateUniqueSlug($validated['name']);

            // Upload image.
            if ($request->hasFile('image')) {
                $imagePath = $request->file('image')
                    ->store('categories', 'public');

                if (!$imagePath) {
                    throw new \RuntimeException('Category image upload failed.');
                }
            }

            // Create category.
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
                'data' => $category->loadCount('products'),
            ], 201);

        } catch (Throwable $e) {
            // Cleanup uploaded image if creation fails.
            if (
                $imagePath &&
                Storage::disk('public')->exists($imagePath)
            ) {
                Storage::disk('public')->delete($imagePath);
            }

            throw $e;
        }
    }


    /**
     * ADMIN: Get one category.
     */
    public function adminShow($id)
    {
        $category = Category::withCount('products')
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $category,
        ]);
    }


    /**
     * ADMIN: Update category.
     */
    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                'unique:categories,name,' . $id,
            ],

            'description' => 'sometimes|nullable|string',

            'image' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:5120',

            'status' => 'sometimes|boolean',
        ]);

        // Update name and slug.
        if (isset($validated['name'])) {
            $category->name = $validated['name'];

            $category->slug = $this->generateUniqueSlug(
                $validated['name'],
                (int) $id
            );
        }

        // Update description only when provided.
        if (array_key_exists('description', $validated)) {
            $category->description = $validated['description'];
        }

        // Keep the old image until the new image is saved.
        $oldImagePath = $category->image;
        $newImagePath = null;

        try {
            // Upload new image.
            if ($request->hasFile('image')) {
                $newImagePath = $request->file('image')
                    ->store('categories', 'public');

                if (!$newImagePath) {
                    throw new \RuntimeException('Category image upload failed.');
                }

                $category->image = $newImagePath;
            }

            // Update status.
            if (array_key_exists('status', $validated)) {
                $category->status = $validated['status'];
            }

            // Save category.
            $category->save();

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
                'message' => 'Category updated successfully.',
                'data' => $category->loadCount('products'),
            ]);

        } catch (Throwable $e) {
            // Remove newly uploaded image if update fails.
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
     * ADMIN: Delete category.
     */
    public function destroy($id)
    {
        $category = Category::findOrFail($id);

        // Prevent deleting category containing products.
        if ($category->products()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete this category because it has products. Move or delete its products first.',
            ], 422);
        }

        $imagePath = $category->image;

        // Delete category from database first.
        $category->delete();

        // Delete image after successful database deletion.
        if (
            $imagePath &&
            Storage::disk('public')->exists($imagePath)
        ) {
            Storage::disk('public')->delete($imagePath);
        }

        return response()->json([
            'success' => true,
            'message' => 'Category deleted successfully.',
        ]);
    }
}
