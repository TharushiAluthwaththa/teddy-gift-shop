
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('graduation_customizes', function (Blueprint $table) {
            $table->id();

            $table->string('customer_name');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();

            $table->string('teddy_type')->default('Graduation Teddy');
            $table->string('color');
            $table->string('size');
            $table->string('teddy_name');

            $table->string('university')->nullable();
            $table->string('garland_color')->nullable();
            $table->string('scroll_or_book')->nullable();

            $table->text('message')->nullable();
            $table->text('requirements')->nullable();

            $table->string('status')->default('Pending');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('graduation_customizes');
    }
};
