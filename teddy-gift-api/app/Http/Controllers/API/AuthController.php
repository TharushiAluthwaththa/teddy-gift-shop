<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    // =====================================
    // REGISTER CUSTOMER
    // =====================================

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'customer',
        ]);

        // Send verification email
        $user->sendEmailVerificationNotification();

        // Do not create token before email verification
        return response()->json([
            'message' => 'Account created. Please check your email and verify your account before logging in.',
        ], 201);
    }


    // =====================================
    // RESEND EMAIL VERIFICATION
    // =====================================

    public function resendVerificationEmail(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $validated['email'])
            ->where('role', 'customer')
            ->first();

        // Generic response prevents email enumeration
        if ($user && !$user->hasVerifiedEmail()) {
            $user->sendEmailVerificationNotification();
        }

        return response()->json([
            'message' => 'If this email belongs to an unverified account, a verification link has been sent.',
        ]);
    }


    // =====================================
    // UPDATE ADMIN EMAIL AND PASSWORD
    // =====================================

    public function updateLoginDetails(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => 'required|string',

            'new_email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],

            'new_password' => 'sometimes|nullable|string|min:8|confirmed',
        ]);

        // Verify current password
        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Current password is incorrect.',
            ], 422);
        }

        $emailChanged = false;
        $passwordChanged = false;

        // Update email
        if (isset($validated['new_email'])) {
            $user->email = $validated['new_email'];
            $emailChanged = true;
        }

        // Update password
        if (!empty($validated['new_password'])) {
            $user->password = Hash::make($validated['new_password']);
            $passwordChanged = true;
        }

        // Check whether anything changed
        if (!$emailChanged && !$passwordChanged) {
            return response()->json([
                'message' => 'Please enter a new email or password.',
            ], 422);
        }

        $user->save();

        // Revoke all existing login tokens after changing credentials
        if ($emailChanged || $passwordChanged) {
            $user->tokens()->delete();
        }

        return response()->json([
            'message' => 'Login details updated successfully. Please log in again.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }


    // =====================================
    // LOGIN CUSTOMER AND ADMIN
    // =====================================

   
public function login(Request $request)
{
    $validated = $request->validate([
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    $user = User::where('email', $validated['email'])->first();

    // Check email and password
    if (!$user || !Hash::check($validated['password'], $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['Incorrect email or password.'],
        ]);
    }

    // Block inactive customers only
    if ($user->role === 'customer' && !$user->is_active) {
        return response()->json([
            'message' => 'Your account has been deactivated. Please contact LUVINA support.',
            'account_inactive' => true,
        ], 403);
    }

    // Require verification for customers only
    if (
        $user->role === 'customer' &&
        !$user->hasVerifiedEmail()
    ) {
        return response()->json([
            'message' => 'Please verify your email address before logging in.',
            'email_not_verified' => true,
        ], 403);
    }

    // Update last login time
    $user->forceFill([
        'last_login_at' => now(),
    ])->save();

    // Create Sanctum token
    $token = $user->createToken('luvina-token')->plainTextToken;

    return response()->json([
        'message' => 'Login successful.',
        'user' => $user,
        'token' => $token,
    ]);
}


    // =====================================
    // GET LOGGED-IN USER
    // =====================================

    public function user(Request $request)
    {
        return response()->json($request->user());
    }


    // =====================================
    // LOGOUT
    // =====================================

    public function logout(Request $request)
    {
        $user = $request->user();

        $currentToken = $user?->currentAccessToken();

        if ($currentToken && method_exists($currentToken, 'delete')) {
            $currentToken->delete();
        }

        return response()->json([
            'message' => 'Logout successful.',
        ]);
    }
}
