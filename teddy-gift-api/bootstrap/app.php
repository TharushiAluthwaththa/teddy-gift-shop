
<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {

        // Admin customer Middleware
       

$middleware->alias([
    'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
    'customer' => \App\Http\Middleware\EnsureUserIsCustomer::class,
]);

        // API requests should not redirect to a login page
        $middleware->redirectGuestsTo(function (Request $request) {
            if ($request->is('api/*')) {
                return null;
            }

            return route('login');
        });

    })
    ->withExceptions(function (Exceptions $exceptions): void {

        // Return JSON errors for API requests
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*')
                || $request->expectsJson(),
        );

    })->create();
