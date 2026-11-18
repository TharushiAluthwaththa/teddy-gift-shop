<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Teddy Bears',
                'slug' => 'teddy-bears',
                'description' => 'Cute and lovely teddy bears',
            ],
            [
                'name' => 'Graduation Teddy',
                'slug' => 'graduation-teddy',
                'description' => 'Special graduation teddy bears',
            ],
            [
                'name' => 'Gift Items',
                'slug' => 'gift-items',
                'description' => 'Special gifts for your loved ones',
            ],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}
