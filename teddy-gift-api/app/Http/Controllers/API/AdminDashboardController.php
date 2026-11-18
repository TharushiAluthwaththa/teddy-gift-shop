<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\CustomizeTeddy;
use App\Models\GraduationCustomize;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class AdminDashboardController extends Controller
{
    public function index()
    {
        // ----------------------------------
        // 1. ALL ORDERS
        // ----------------------------------

        $shopOrders = Order::with('items')->latest()->get();
        $teddyOrders = CustomizeTeddy::latest()->get();
        $graduationOrders = GraduationCustomize::latest()->get();

        $totalOrders = $shopOrders->count()
            + $teddyOrders->count()
            + $graduationOrders->count();

        // ----------------------------------
        // 2. TOTAL PRODUCTS
        // ----------------------------------

        $totalProducts = Product::count();

        // ----------------------------------
        // 3. TOTAL CUSTOMERS
        // Count unique email / phone
        // ----------------------------------

        $customerKeys = [];

        $addCustomer = function ($customer) use (&$customerKeys) {
            $email = strtolower(trim((string) ($customer->email ?? '')));
            $phone = preg_replace(
                '/[^0-9]/',
                '',
                (string) ($customer->phone ?? '')
            );

            if ($email !== '') {
                $customerKeys[] = 'email:' . $email;
            } elseif ($phone !== '') {
                $customerKeys[] = 'phone:' . $phone;
            } else {
                $customerKeys[] = 'record:' . count($customerKeys);
            }
        };

        // Registered users
        foreach (DB::table('users')->get() as $user) {
            $addCustomer($user);
        }

        // Shop order customers
        foreach ($shopOrders as $order) {
            $addCustomer($order);
        }

        // Teddy customization customers
        foreach ($teddyOrders as $order) {
            $addCustomer($order);
        }

        // Graduation customization customers
        foreach ($graduationOrders as $order) {
            $addCustomer($order);
        }

        $totalCustomers = count(array_unique($customerKeys));

        // ----------------------------------
        // 4. REVENUE
        // Only Paid records
        // ----------------------------------

        $paidRevenues = DB::table('revenues')
            ->where('status', 'Paid')
            ->get();

        $totalRevenue = (float) $paidRevenues->sum('amount');

        // ----------------------------------
        // 5. WEEKLY SALES - LAST 7 DAYS
        // ----------------------------------

        $weeklySales = [];

        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);

            $amount = $paidRevenues->filter(function ($revenue) use ($date) {
                $revenueDate = $revenue->payment_date
                    ? Carbon::parse($revenue->payment_date)
                    : Carbon::parse($revenue->created_at);

                return $revenueDate->isSameDay($date);
            })->sum('amount');

            $weeklySales[] = [
                'day' => $date->format('D'),
                'amount' => (float) $amount,
            ];
        }

        // ----------------------------------
        // 6. ORDER STATUS SUMMARY
        // ----------------------------------

        $allOrderRecords = $shopOrders
            ->concat($teddyOrders)
            ->concat($graduationOrders);

        $countStatus = function ($status) use ($allOrderRecords) {
            return $allOrderRecords->filter(function ($order) use ($status) {
                return strtolower($order->status ?? '') === strtolower($status);
            })->count();
        };

        // ----------------------------------
        // 7. RECENT ORDERS
        // ----------------------------------

        $recentShopOrders = $shopOrders->map(function ($order) {
            $productNames = $order->items->map(function ($item) {
                return $item->product_name
                    ?? $item->name
                    ?? (
                        isset($item->product_id)
                            ? 'Product #' . $item->product_id
                            : 'Shop Product'
                    );
            })->filter()->unique()->values()->implode(', ');

            return [
                'id' => $order->order_number,
                'customer' => $order->customer_name,
                'product' => $productNames ?: 'Shop Order',
                'amount' => (float) $order->total,
                'status' => $order->status,
                'created_at' => $order->created_at,
                'type' => 'Shop Order',
            ];
        });

        $recentTeddyOrders = $teddyOrders->map(function ($order) {
            return [
                'id' => 'TG-' . $order->id,
                'customer' => $order->customer_name,
                'product' => $order->gift_type
                    ?? $order->teddy_type
                    ?? 'Teddy & Gift Customization',
                'amount' => null,
                'status' => $order->status,
                'created_at' => $order->created_at,
                'type' => 'Teddy & Gift',
            ];
        });

        $recentGraduationOrders = $graduationOrders->map(function ($order) {
            return [
                'id' => 'GT-' . $order->id,
                'customer' => $order->customer_name,
                'product' => $order->teddy_type
                    ?? 'Graduation Teddy Customization',
                'amount' => null,
                'status' => $order->status,
                'created_at' => $order->created_at,
                'type' => 'Graduation Teddy',
            ];
        });

        $recentOrders = $recentShopOrders
            ->concat($recentTeddyOrders)
            ->concat($recentGraduationOrders)
            ->sortByDesc('created_at')
            ->take(6)
            ->values();

        // ----------------------------------
        // RESPONSE
        // ----------------------------------

        return response()->json([
            'success' => true,

            'stats' => [
                'total_revenue' => $totalRevenue,
                'total_orders' => $totalOrders,
                'total_products' => $totalProducts,
                'total_customers' => $totalCustomers,
            ],

            'order_summary' => [
                'pending' => $countStatus('Pending'),
                'processing' => $countStatus('Processing'),
                'delivered' => $countStatus('Delivered'),
            ],

            'weekly_sales' => $weeklySales,

            'recent_orders' => $recentOrders,
        ]);
    }
}
