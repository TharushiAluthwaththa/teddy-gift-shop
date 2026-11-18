<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Order;
use Illuminate\Http\Request;
use App\Notifications\OrderStatusUpdated;

class AdminCustomerController extends Controller
{
    // View all customers
    public function index(Request $request)
    {
        $customers = User::where('role', 'customer')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                      ->orWhere('email', 'LIKE', "%{$search}%");
                });
            })
            ->select(
                'id',
                'name',
                'email',
                'last_login_at',
                'created_at'
            )
            ->latest()
            ->paginate(10);

        return response()->json($customers);
    }

    // View customer details + all their orders
    public function show($id)
    {
        $customer = User::where('role', 'customer')
            ->select(
                'id',
                'name',
                'email',
                'last_login_at',
                'created_at'
            )
            ->findOrFail($id);

        // Get this customer's orders and order items
        $orders = Order::with('items')
            ->where('user_id', $customer->id)
            ->latest()
            ->get();

        // Calculate total spent
        $totalSpent = $orders->sum('total');

        return response()->json([
            'customer' => $customer,

            'total_orders' => $orders->count(),

            'total_spent' => $totalSpent,

            'orders' => $orders,
        ]);
    }

    // Delete customer
    public function destroy($id)
    {
        $customer = User::where('role', 'customer')
            ->findOrFail($id);

        $customer->delete();

        return response()->json([
            'message' => 'Customer deleted successfully.',
        ]);
    }


    // Update order status
public function updateOrderStatus(Request $request, $orderId)
{
    $validated = $request->validate([
        'status' => 'required|in:Pending,Processing,Shipped,Delivered',
    ]);

    $order = Order::with('user')->findOrFail($orderId);

    $oldStatus = $order->status;

    $order->status = $validated['status'];
    $order->save();

    // Send notification only when status changes
    if ($oldStatus !== $order->status && $order->user) {
        $order->user->notify(
            new OrderStatusUpdated($order)
        );
    }

    return response()->json([
        'message' => 'Order status updated successfully.',
        'order' => $order,
    ]);
}
}