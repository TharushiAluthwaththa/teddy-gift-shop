<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\Product;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'category' => 'teddy-bears',
                'name' => 'Classic Brown Teddy',
                'slug' => 'classic-brown-teddy',
                'description' => 'A soft and lovely classic brown teddy bear.',
                'price' => 4500,
                'old_price' => 5200,
                'image' => '/images/brown-teddy.jpg',
                'rating' => 4.9,
                'stock' => 15,
                'colors' => ['Brown', 'White', 'Pink'],
                'sizes' => ['Small', 'Medium', 'Large'],
                'featured' => true,
            ],
            [
                'category' => 'graduation-teddy',
                'name' => 'Graduation Teddy',
                'slug' => 'graduation-teddy',
                'description' => 'A special teddy bear for graduation celebrations.',
                'price' => 6500,
                'old_price' => 7500,
                'image' => '/images/graduation-bear.jpg',
                'rating' => 5.0,
                'stock' => 10,
                'colors' => ['White', 'Brown', 'Pink'],
                'sizes' => ['Medium', 'Large'],
                'featured' => true,
            ],
            [
                'category' => 'graduation-teddy',
                'name' => 'Personalized Graduation Bear',
                'slug' => 'personalized-graduation-bear',
                'description' => 'A graduation bear with personalized details.',
                'price' => 7800,
                'old_price' => 8000,
                'image' => '/images/graduation-bear.jpg',
                'rating' => 5.0,
                'stock' => 10,
                'colors' => ['Black', 'Pink', 'Blue'],
                'sizes' => ['Medium', 'Large'],
                'featured' => true,
            ],
            [
                'category' => 'gift-items',
                'name' => 'Special Gift Set',
                'slug' => 'special-gift-set',
                'description' => 'A beautiful gift set for special occasions.',
                'price' => 2000,
                'old_price' => null,
                'image' => null,
                'rating' => 4.8,
                'stock' => 20,
                'colors' => [],
                'sizes' => [],
                'featured' => true,
            ],
        ];

        foreach ($products as $item) {
            $category = Category::where('slug', $item['category'])->firstOrFail();

            unset($item['category']);

            Product::updateOrCreate(
                ['slug' => $item['slug']],
                array_merge($item, [
                    'category_id' => $category->id,
                    'status' => true,
                ])
            );
        }
    }
}

