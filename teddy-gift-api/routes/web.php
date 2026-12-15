<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Illuminate\Auth\Events\Verified;
use App\Models\User;

Route::get('/', function () {
    return view('welcome');
});

// EMAIL VERIFICATION
Route::get('/email/verify/{id}/{hash}', function (
    Request $request,
    string $id,
    string $hash
) {
    $user = User::findOrFail($id);

    // Check that the URL hash matches the user's email
    if (!hash_equals(sha1($user->getEmailForVerification()), $hash)) {
        abort(403, 'Invalid verification link.');
    }

    if (!$user->hasVerifiedEmail()) {
        if ($user->markEmailAsVerified()) {
            event(new Verified($user));
        }
    }

    return response(
        '<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>LUVINA - Email Verified</title>
        </head>
        <body style="font-family:Arial;text-align:center;padding:60px 20px;background:#fff7f8;color:#49343d;">
            <h1 style="color:#bd7894;">LUVINA</h1>
            <h2>Email Verified Successfully!</h2>
            <p>Your account is now verified. You can log in to LUVINA.</p>
            <a href="http://localhost:5173/login"
               style="display:inline-block;padding:12px 25px;background:#bd7894;color:white;text-decoration:none;border-radius:8px;">
               Go to Login
            </a>
        </body>
        </html>'
    );

})->middleware(['signed', 'throttle:6,1'])
  ->name('verification.verify');