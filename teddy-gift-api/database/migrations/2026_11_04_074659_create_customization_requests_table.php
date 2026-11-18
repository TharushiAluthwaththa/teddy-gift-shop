<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   
public function up(): void
{
    Schema::create('customization_requests', function (Blueprint $table) {
        $table->id();

        // Customer Details
        $table->string('customer_name');
        $table->string('email')->nullable();
        $table->string('phone')->nullable();

        // Teddy Details
        $table->string('teddy_type');
        $table->string('color');
        $table->string('size');
        $table->string('teddy_name');

        // Graduation Details
        $table->string('university')->nullable();
        $table->string('garland_color')->nullable();
        $table->string('scroll_or_book')->nullable();

        // Additional Details
        $table->text('message')->nullable();
        $table->text('requirements')->nullable();

        // Order Status
        $table->string('status')->default('Pending');

        $table->timestamps();
    });
}


    /**
     * Reverse the migrations.
     */
    

     public function down(): void
   {
        Schema::dropIfExists('customization_requests');
   }
   
};
