
<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Products table already exists.
        // Original migration: 2026_11_07_003833_create_products_table
    }

    public function down(): void
    {
        // Keep the existing products table safe.
    }
};
