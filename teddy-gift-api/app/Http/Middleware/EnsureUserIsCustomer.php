<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsCustomer
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        if ($user->role !== 'customer') {
            return response()->json([
                'message' => 'Access denied. Customer only.'
            ], 403);
        }

        // Block deactivated customers and revoke their tokens
        if (!$user->is_active) {
            $user->tokens()->delete();

            return response()->json([
                'message' => 'Your account has been deactivated.',
                'account_inactive' => true,
            ], 403);
        }

        return $next($request);
    }
}
