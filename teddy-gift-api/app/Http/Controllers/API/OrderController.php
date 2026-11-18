<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    // Place order
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:30',
            'address' => 'required|string',
            'city' => 'required|string|max:150',
            'postal_code' => 'nullable|string|max:30',
            'payment_method' => [
                'required',
                Rule::in(['Cash on Delivery', 'Bank Transfer']),
            ],
            'notes' => 'nullable|string',
        ]);

        $userId = $request->user()->id;

        try {
            $order = DB::transaction(function () use ($validated, $userId) {

                $cartItems = CartItem::where('user_id', $userId)
                    ->with('product')
                    ->get();

                if ($cartItems->isEmpty()) {
                    throw new \Exception('Your cart is empty.');
                }

                $subtotal = 0;

                // Lock products and validate stock
                $products = [];

                foreach ($cartItems as $item) {
                    $product = Product::whereKey($item->product_id)
                        ->lockForUpdate()
                        ->first();

                    if (!$product) {
                        throw new \Exception('A product in your cart is no longer available.');
                    }

                    if ($item->quantity > $product->stock) {
                        throw new \Exception(
                            $product->name . ' does not have enough stock.'
                        );
                    }

                    $products[$item->id] = $product;

                    $subtotal += (float) $product->price * $item->quantity;
                }

                // Change this value when you decide your delivery fee
                $deliveryFee = 0;

                $total = $subtotal + $deliveryFee;

                $order = Order::create([
                    'user_id' => $userId,
                    'order_number' => 'TL-' . strtoupper(Str::random(10)),
                    'customer_name' => $validated['customer_name'],
                    'email' => $validated['email'],
                    'phone' => $validated['phone'],
                    'address' => $validated['address'],
                    'city' => $validated['city'],
                    'postal_code' => $validated['postal_code'] ?? null,
                    'payment_method' => $validated['payment_method'],
                    'notes' => $validated['notes'] ?? null,
                    'subtotal' => $subtotal,
                    'delivery_fee' => $deliveryFee,
                    'total' => $total,
                    'status' => 'Pending',
                ]);

                foreach ($cartItems as $item) {
                    $product = $products[$item->id];

                    $unitPrice = (float) $product->price;
                    $lineTotal = $unitPrice * $item->quantity;

                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'product_image' => $product->image,
                        'unit_price' => $unitPrice,
                        'color' => $item->color,
                        'size' => $item->size,
                        'quantity' => $item->quantity,
                        'line_total' => $lineTotal,
                    ]);

                    $product->decrement('stock', $item->quantity);
                }

                // Empty cart after successful order
                CartItem::where('user_id', $userId)->delete();

                return $order->load('items');
            });

            return response()->json([
                'message' => 'Order placed successfully.',
                'order' => $order,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    // View logged-in user's orders
    public function index(Request $request)
    {
        $orders = Order::with('items')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($orders);
    }

    // View one order
    public function show(Request $request, $id)
    {
        $order = Order::with('items')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json($order);
    }
}