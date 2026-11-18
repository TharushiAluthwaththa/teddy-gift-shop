<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Support\Carbon;

class AdminRevenueController extends Controller
{
    public function index()
    {
        // Cancelled නොවූ Shop Orders
        $orders = Order::where('status', '!=', 'Cancelled');

        // Total Order Value
        $totalRevenue = (clone $orders)->sum('total');

        // Delivered Revenue
        $deliveredRevenue = Order::where('status', 'Delivered')
            ->sum('total');

        // Today's Order Value
        $todayRevenue = (clone $orders)
            ->whereDate('created_at', Carbon::today())
            ->sum('total');

        // Total Shop Orders
        $totalOrders = (clone $orders)->count();

        // Delivered Orders
        $deliveredOrders = Order::where('status', 'Delivered')
            ->count();

        // Pending Orders
        $pendingOrders = Order::where('status', 'Pending')
            ->count();

        // Monthly Revenue - Last 6 Months
        $monthlyRevenue = [];

        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);

            $amount = Order::where('status', '!=', 'Cancelled')
                ->whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->sum('total');

            $monthlyRevenue[] = [
                'month' => $date->format('M Y'),
                'revenue' => (float) $amount,
            ];
        }

        // Recent Shop Orders
        $recentTransactions = Order::latest()
            ->take(10)
            ->get([
                'id',
                'order_number',
                'customer_name',
                'phone',
                'total',
                'payment_method',
                'status',
                'created_at',
            ]);

        return response()->json([
            'success' => true,

            'summary' => [
                'total_revenue' => (float) $totalRevenue,
                'delivered_revenue' => (float) $deliveredRevenue,
                'today_revenue' => (float) $todayRevenue,
                'total_orders' => $totalOrders,
                'delivered_orders' => $deliveredOrders,
                'pending_orders' => $pendingOrders,
            ],

            'monthly_revenue' => $monthlyRevenue,

            'recent_transactions' => $recentTransactions,
        ]);
    }
}
