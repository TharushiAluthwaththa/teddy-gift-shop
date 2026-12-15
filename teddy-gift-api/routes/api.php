
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\API\CustomizationRequestController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\CustomizeTeddyController;
use App\Http\Controllers\API\ContactMessageController;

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


// =====================================
// PUBLIC STORE SETTINGS
// =====================================

Route::get('/store-settings', [
    AdminSettingsController::class,
    'publicSettings'
]);


// =====================================
// PUBLIC CONTACT MESSAGES
// =====================================

Route::post('/contact-messages', [
    ContactMessageController::class,
    'store'
])->middleware('throttle:5,1');


// =====================================
// AUTHENTICATION
// =====================================

Route::post('/register', [
    AuthController::class,
    'register'
])->middleware('throttle:3,1');

Route::post('/login', [
    AuthController::class,
    'login'
])->middleware('throttle:5,1');

Route::post('/email/resend', [
    AuthController::class,
    'resendVerificationEmail'
])->middleware('throttle:6,1');


// =====================================
// AUTHENTICATED USER ROUTES
// ADMIN + CUSTOMER
// =====================================

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [AuthController::class, 'user']);

    Route::post('/logout', [AuthController::class, 'logout']);

});


// =====================================
// CUSTOMER AUTHENTICATED ROUTES
// CUSTOMER ONLY
// =====================================

Route::middleware(['auth:sanctum', 'customer'])->group(function () {

    // Wishlist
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

    // Notifications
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


// =====================================
// ADMIN ONLY ROUTES
// =====================================

Route::middleware(['auth:sanctum', 'admin'])
    ->prefix('admin')
    ->group(function () {

        // Admin Customers
        Route::get('/customers', [AdminCustomerController::class, 'index']);
        Route::get('/customers/{id}', [AdminCustomerController::class, 'show']);
        Route::delete('/customers/{id}', [AdminCustomerController::class, 'destroy']);

        Route::patch('/orders/{orderId}/status', [
            AdminCustomerController::class,
            'updateOrderStatus'
        ]);

        // Admin Orders
        Route::get('/orders', [AdminOrderController::class, 'index']);

        Route::patch('/orders/{type}/{id}/status', [
            AdminOrderController::class,
            'updateStatus'
        ]);

        // Admin Login Details
        Route::put('/login-details', [
            AuthController::class,
            'updateLoginDetails'
        ]);

        // Admin Settings
        Route::get('/settings', [AdminSettingsController::class, 'index']);
        Route::put('/settings', [AdminSettingsController::class, 'update']);

        // Admin Revenue
        Route::get('/revenue', [AdminRevenueController::class, 'index']);

        // Admin Products
        Route::get('/products', [ProductController::class, 'adminIndex']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::get('/products/{id}', [ProductController::class, 'adminShow']);
        Route::put('/products/{id}', [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);

        // Admin Dashboard
        Route::get('/dashboard', [AdminDashboardController::class, 'index']);

        // Admin Categories
        Route::get('/categories', [CategoryController::class, 'adminIndex']);
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::get('/categories/{id}', [CategoryController::class, 'adminShow']);
        Route::post('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        // Admin Contact Messages
        Route::get('/contact-messages', [
            ContactMessageController::class,
            'index'
        ]);

        Route::get('/contact-messages/{id}', [
            ContactMessageController::class,
            'show'
        ]);

        Route::patch('/contact-messages/{id}', [
            ContactMessageController::class,
            'update'
        ]);

        Route::delete('/contact-messages/{id}', [
            ContactMessageController::class,
            'destroy'
        ]);

    });


// =====================================
// PUBLIC CATEGORIES
// =====================================

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);


// =====================================
// PUBLIC PRODUCTS
// =====================================

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);


// ==========================================
// CUSTOMIZATION REQUESTS
// ==========================================

// PUBLIC
Route::post('/customization-requests', [
    CustomizationRequestController::class,
    'store'
]);

// ADMIN ONLY
Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    Route::get('/customization-requests', [
        CustomizationRequestController::class,
        'index'
    ]);

    Route::get('/customization-requests/{id}', [
        CustomizationRequestController::class,
        'show'
    ]);

    Route::put('/customization-requests/{id}', [
        CustomizationRequestController::class,
        'update'
    ]);

    Route::delete('/customization-requests/{id}', [
        CustomizationRequestController::class,
        'destroy'
    ]);

});


// ==========================================
// TEDDY & GIFT CUSTOMIZATIONS
// ==========================================

// PUBLIC
Route::post('/customize-teddies', [
    CustomizeTeddyController::class,
    'store'
]);

// ADMIN ONLY
Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    Route::get('/customize-teddies', [
        CustomizeTeddyController::class,
        'index'
    ]);

    Route::get('/customize-teddies/{id}', [
        CustomizeTeddyController::class,
        'show'
    ]);

    Route::put('/customize-teddies/{id}', [
        CustomizeTeddyController::class,
        'update'
    ]);

    Route::delete('/customize-teddies/{id}', [
        CustomizeTeddyController::class,
        'destroy'
    ]);

});
