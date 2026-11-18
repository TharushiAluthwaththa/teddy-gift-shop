
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\CustomizationRequestController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\CustomizeTeddyController;
use App\Http\Controllers\API\GraduationCustomizeController;

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\AdminCustomerController;
use App\Http\Controllers\API\CartController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\WishlistController;
use App\Http\Controllers\API\AdminOrderController;
use App\Http\Controllers\API\AdminSettingsController;
use App\Http\Controllers\API\AdminDashboardController;
use App\Http\Controllers\API\AdminRevenueController;

use App\Http\Controllers\API\NotificationController;

Route::middleware('auth:sanctum')->group(function () {


// Wishlist Routes
   

     Route::get('/wishlist', [WishlistController::class, 'index']);
    Route::post('/wishlist', [WishlistController::class, 'store']);
    Route::delete('/wishlist/{productId}', [WishlistController::class, 'destroy']);

    // Cart
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::put('/cart/{id}', [CartController::class, 'update']);
    Route::delete('/cart/{id}', [CartController::class, 'destroy']);
    Route::delete('/cart', [CartController::class, 'clear']);

    // Orders
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);


      Route::get('/notifications', [NotificationController::class, 'index']);

    Route::patch('/notifications/{id}/read', [
        NotificationController::class,
        'markAsRead'
    ]);

    Route::patch('/notifications/read-all', [
        NotificationController::class,
        'markAllAsRead'
    ]);

});


// ADMIN ONLY ROUTES
Route::middleware(['auth:sanctum', 'admin'])
    ->prefix('admin')
    ->group(function () {
        Route::get('/customers', [AdminCustomerController::class, 'index']);
        Route::get('/customers/{id}', [AdminCustomerController::class, 'show']);
        Route::delete('/customers/{id}', [AdminCustomerController::class, 'destroy']);

        Route::patch( '/orders/{orderId}/status', [AdminCustomerController::class, 'updateOrderStatus'] );


Route::get('/orders', [AdminOrderController::class, 'index']);

Route::patch('/orders/{type}/{id}/status', [
    AdminOrderController::class,
    'updateStatus'
]);


// Admin Settings
Route::get('/settings', [AdminSettingsController::class, 'index']);
Route::put('/settings', [AdminSettingsController::class, 'update']);

// Admin Revenue
Route::get('/revenue', [AdminRevenueController::class, 'index']);

// ADMIN PRODUCT ROUTES
Route::get('/products', [ProductController::class, 'adminIndex']);
Route::post('/products', [ProductController::class, 'store']);
Route::get('/products/{id}', [ProductController::class, 'adminShow']);
Route::put('/products/{id}', [ProductController::class, 'update']);
Route::delete('/products/{id}', [ProductController::class, 'destroy']);

//Admin Dasboard
Route::get('/dashboard', [AdminDashboardController::class, 'index']);

Route::get('/categories', [CategoryController::class, 'adminIndex']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::get('/categories/{id}', [CategoryController::class, 'adminShow']);
    Route::post('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    });

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [AuthController::class, 'user']);

    Route::post('/logout', [AuthController::class, 'logout']);

});


// Categories
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);



// Products
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

// Customization Requests
Route::get('/customization-requests', [CustomizationRequestController::class, 'index']);
Route::post('/customization-requests', [CustomizationRequestController::class, 'store']);
Route::get('/customization-requests/{id}', [CustomizationRequestController::class, 'show']);
Route::put('/customization-requests/{id}', [CustomizationRequestController::class, 'update']);
Route::delete('/customization-requests/{id}', [CustomizationRequestController::class, 'destroy']);


// Teddy & Gift Customization Routes
Route::get('/customize-teddies', [CustomizeTeddyController::class, 'index']);
Route::post('/customize-teddies', [CustomizeTeddyController::class, 'store']);
Route::get('/customize-teddies/{id}', [CustomizeTeddyController::class, 'show']);
Route::put('/customize-teddies/{id}', [CustomizeTeddyController::class, 'update']);
Route::delete('/customize-teddies/{id}', [CustomizeTeddyController::class, 'destroy']);



// Graduation Customization Routes
Route::get('/graduation-customizes', [GraduationCustomizeController::class, 'index']);
Route::post('/graduation-customizes', [GraduationCustomizeController::class, 'store']);
Route::get('/graduation-customizes/{id}', [GraduationCustomizeController::class, 'show']);
Route::put('/graduation-customizes/{id}', [GraduationCustomizeController::class, 'update']);
Route::delete('/graduation-customizes/{id}', [GraduationCustomizeController::class, 'destroy']);


