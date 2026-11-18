<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customize_teddies', function (Blueprint $table) {
            $table->string('customer_name')->after('id');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();

            $table->string('gift_type');
            $table->string('teddy_type')->nullable();
            $table->string('color')->nullable();
            $table->string('size')->nullable();
            $table->string('teddy_name')->nullable();
            $table->text('gift_details')->nullable();

            $table->text('message')->nullable();
            $table->text('requirements')->nullable();

            $table->string('status')->default('Pending');
        });
    }

    public function down(): void
    {
        Schema::table('customize_teddies', function (Blueprint $table) {
            $table->dropColumn([
                'customer_name',
                'email',
                'phone',
                'gift_type',
                'teddy_type',
                'color',
                'size',
                'teddy_name',
                'gift_details',
                'message',
                'requirements',
                'status',
            ]);
        });
    }
};