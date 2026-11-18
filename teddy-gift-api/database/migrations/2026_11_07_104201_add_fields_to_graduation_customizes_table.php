
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $columns = [
            'customer_name' => fn ($table) => $table->string('customer_name'),
            'email' => fn ($table) => $table->string('email')->nullable(),
            'phone' => fn ($table) => $table->string('phone')->nullable(),
            'teddy_type' => fn ($table) => $table->string('teddy_type')->default('Graduation Teddy'),
            'color' => fn ($table) => $table->string('color'),
            'size' => fn ($table) => $table->string('size'),
            'teddy_name' => fn ($table) => $table->string('teddy_name'),
            'university' => fn ($table) => $table->string('university')->nullable(),
            'garland_color' => fn ($table) => $table->string('garland_color')->nullable(),
            'scroll_or_book' => fn ($table) => $table->string('scroll_or_book')->nullable(),
            'message' => fn ($table) => $table->text('message')->nullable(),
            'requirements' => fn ($table) => $table->text('requirements')->nullable(),
            'status' => fn ($table) => $table->string('status')->default('Pending'),
        ];

        foreach ($columns as $column => $callback) {
            if (!Schema::hasColumn('graduation_customizes', $column)) {
                Schema::table('graduation_customizes', function (Blueprint $table) use ($callback) {
                    $callback($table);
                });
            }
        }
    }

    public function down(): void
    {
        // Keep existing database columns and data safe.
    }
};
