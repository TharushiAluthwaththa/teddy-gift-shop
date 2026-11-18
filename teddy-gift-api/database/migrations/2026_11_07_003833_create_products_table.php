
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();

            // Category Relationship
            $table->foreignId('category_id')
                ->constrained('categories')
                ->cascadeOnDelete();

            // Product Details
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();

            // Product Price
            $table->decimal('price', 10, 2);
            $table->decimal('old_price', 10, 2)->nullable();

            // Product Image
            $table->string('image')->nullable();

            // Other Details
            $table->decimal('rating', 2, 1)->default(0);
            $table->integer('stock')->default(0);

            // Colors and Sizes
            $table->json('colors')->nullable();
            $table->json('sizes')->nullable();

            // Product Status
            $table->boolean('featured')->default(false);
            $table->boolean('status')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
