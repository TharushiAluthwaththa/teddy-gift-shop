<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\CustomizeTeddy;
use App\Models\GraduationCustomize;

class AdminOrderController extends Controller
{
    public function index(Request $request)
    {
        $shopOrders = Order::with('items')->latest()->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'type' => 'shop',
                    'order_type' => 'Shop Order',
                    'customer_name' => $order->customer_name,
                    'email' => $order->email,
                    'phone' => $order->phone,
                    'address' => $order->address,
                    'city' => $order->city,
                    'postal_code' => $order->postal_code,
                    'payment_method' => $order->payment_method,
                    'notes' => $order->notes,
                    'subtotal' => $order->subtotal,
                    'delivery_fee' => $order->delivery_fee,
                    'total' => $order->total,
                    'items' => $order->items,
                    'status' => $order->status,
                    'created_at' => $order->created_at,
                ];
            });

        $teddyOrders = CustomizeTeddy::latest()->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => 'TG-' . $order->id,
                    'type' => 'teddy_gift',
                    'order_type' => 'Teddy & Gifts Customization',
                    'customer_name' => $order->customer_name,
                    'email' => $order->email,
                    'phone' => $order->phone,
                    'gift_type' => $order->gift_type,
                    'teddy_type' => $order->teddy_type,
                    'color' => $order->color,
                    'size' => $order->size,
                    'teddy_name' => $order->teddy_name,
                    'gift_details' => $order->gift_details,
                    'message' => $order->message,
                    'requirements' => $order->requirements,
                    'status' => $order->status,
                    'created_at' => $order->created_at,
                ];
            });

        $graduationOrders = GraduationCustomize::latest()->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => 'GT-' . $order->id,
                    'type' => 'graduation',
                    'order_type' => 'Graduation Teddy Customization',
                    'customer_name' => $order->customer_name,
                    'email' => $order->email,
                    'phone' => $order->phone,
                    'teddy_type' => $order->teddy_type,
                    'color' => $order->color,
                    'size' => $order->size,
                    'teddy_name' => $order->teddy_name,
                    'university' => $order->university,
                    'garland_color' => $order->garland_color,
                    'scroll_or_book' => $order->scroll_or_book,
                    'message' => $order->message,
                    'requirements' => $order->requirements,
                    'status' => $order->status,
                    'created_at' => $order->created_at,
                ];
            });

        $allOrders = $shopOrders
            ->concat($teddyOrders)
            ->concat($graduationOrders);

        if ($request->filled('search')) {
            $search = strtolower($request->search);

            $allOrders = $allOrders->filter(function ($order) use ($search) {
                return str_contains(strtolower($order['order_number'] ?? ''), $search)
                    || str_contains(strtolower($order['customer_name'] ?? ''), $search)
                    || str_contains(strtolower($order['email'] ?? ''), $search)
                    || str_contains(strtolower($order['phone'] ?? ''), $search);
            });
        }

        if ($request->filled('type') && $request->type !== 'all') {
            $allOrders = $allOrders->where('type', $request->type);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $allOrders = $allOrders->filter(function ($order) use ($request) {
                return strtolower($order['status']) === strtolower($request->status);
            });
        }

        $allOrders = $allOrders->sortByDesc('created_at')->values();

        $perPage = 10;
        $currentPage = max(1, (int) $request->get('page', 1));
        $total = $allOrders->count();

        $orders = $allOrders
            ->slice(($currentPage - 1) * $perPage, $perPage)
            ->values();

        return response()->json([
            'success' => true,
            'data' => $orders,
            'pagination' => [
                'current_page' => $currentPage,
                'per_page' => $perPage,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / $perPage)),
            ],
        ]);
    }

    public function updateStatus(Request $request, $type, $id)
    {
        $request->validate([
            'status' => 'required|in:Pending,Confirmed,Processing,Ready,Shipped,Delivered,Cancelled',
        ]);

        if ($type === 'shop') {
            $order = Order::findOrFail($id);
        } elseif ($type === 'teddy_gift') {
            $order = CustomizeTeddy::findOrFail($id);
        } elseif ($type === 'graduation') {
            $order = GraduationCustomize::findOrFail($id);
        } else {
            return response()->json([
                'success' => false,
                'message' => 'Invalid order type',
            ], 400);
        }

        $order->status = $request->status;
        $order->save();

        return response()->json([
            'success' => true,
            'message' => 'Order status updated successfully',
            'data' => $order,
        ]);
    }
}
