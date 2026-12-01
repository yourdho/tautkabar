<?php

use App\Http\Middleware\AdminPasswordMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php')
    ->withMiddleware(function (Middleware $middleware) {
        // Daftarkan alias middleware proteksi halaman admin
        $middleware->alias([
            'admin.auth' => AdminPasswordMiddleware::class,
        ]);
    })
    ->withExceptions()
    ->create();
